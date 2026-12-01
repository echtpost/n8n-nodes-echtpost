import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';
import { getMotives } from './listSearch/getMotives';
import { getTemplates } from './loadOptions/getTemplates';
import { accountDescription } from './resources/account';
import * as account from './resources/account/operations';
import { cardDescription } from './resources/card';
import * as card from './resources/card/operations';
import { contactDescription } from './resources/contact';
import * as contact from './resources/contact/operations';
import { groupDescription } from './resources/group';
import * as group from './resources/group/operations';

type Operation = (
	this: IExecuteFunctions,
	itemIndex: number,
) => Promise<IDataObject | IDataObject[]>;

const operations: Record<string, Record<string, Operation>> = {
	card: {
		create: card.create,
		createFromTemplate: card.createFromTemplate,
		checkTextFit: card.checkTextFit,
		get: card.get,
		cancel: card.cancel,
	},
	contact: {
		create: contact.create,
		get: contact.get,
		update: contact.update,
		delete: contact.remove,
		getAll: contact.getAll,
	},
	group: {
		create: group.create,
		get: group.get,
		update: group.update,
		delete: group.remove,
		getAll: group.getAll,
	},
	account: {
		getCreditBalance: account.getCreditBalance,
	},
};

export class EchtPost implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'EchtPost',
		name: 'echtPost',
		icon: { light: 'file:echtpost.svg', dark: 'file:echtpost.dark.svg' },
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Send real postcards and manage contacts with the EchtPost API',
		defaults: {
			name: 'EchtPost',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'echtPostApi', required: true }],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Account', value: 'account' },
					{ name: 'Card', value: 'card' },
					{ name: 'Contact', value: 'contact' },
					{ name: 'Group', value: 'group' },
				],
				default: 'card',
			},
			...cardDescription,
			...contactDescription,
			...groupDescription,
			...accountDescription,
		],
	};

	methods = {
		listSearch: { getMotives },
		loadOptions: { getTemplates },
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;
		const run = operations[resource]?.[operation];
		if (!run) {
			throw new NodeOperationError(this.getNode(), `Unknown operation: ${resource} ${operation}`);
		}

		const returnData: INodeExecutionData[] = [];
		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			let itemResult = run.call(this, itemIndex).then((responseData) =>
				this.helpers.constructExecutionMetaData(this.helpers.returnJsonArray(responseData), {
					itemData: { item: itemIndex },
				}),
			);
			if (this.continueOnFail()) {
				itemResult = itemResult.catch((error: Error) => [
					{ json: { error: error.message }, pairedItem: { item: itemIndex } },
				]);
			}
			returnData.push(...(await itemResult));
		}

		return [returnData];
	}
}

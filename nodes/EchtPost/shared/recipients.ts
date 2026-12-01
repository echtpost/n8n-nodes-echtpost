import type {
	IDataObject,
	IDisplayOptions,
	IExecuteFunctions,
	INodeProperties,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import { compact, snakeCaseKeys } from './compact';
import { addressFields, optionalAddressFields } from './descriptions';

export function parseIdList(
	this: IExecuteFunctions,
	value: unknown,
	label: string,
	itemIndex: number,
): number[] {
	const entries = String(value)
		.split(',')
		.map((entry) => entry.trim())
		.filter(Boolean);
	if (entries.length === 0 || entries.some((entry) => !/^\d+$/.test(entry))) {
		throw new NodeOperationError(this.getNode(), `${label} must be numbers separated by commas.`, {
			itemIndex,
		});
	}
	return entries.map(Number);
}

export function sendToFields(show: IDisplayOptions['show']): INodeProperties[] {
	return [
		{
			displayName: 'Send To',
			name: 'sendTo',
			type: 'options',
			default: 'address',
			displayOptions: { show },
			options: [
				{ name: 'Address', value: 'address', description: 'One recipient address' },
				{ name: 'Contacts', value: 'contacts', description: 'Saved EchtPost contacts' },
				{ name: 'Groups', value: 'groups', description: 'All contacts in EchtPost groups' },
			],
		},
		...addressFields({ ...show, sendTo: ['address'] }),
		{
			displayName: 'Additional Address Fields',
			name: 'additionalAddressFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions: { show: { ...show, sendTo: ['address'] } },
			options: optionalAddressFields,
		},
		{
			displayName: 'Contact IDs',
			name: 'contactIds',
			type: 'string',
			required: true,
			default: '',
			placeholder: 'e.g. 101, 102',
			description: 'IDs of saved contacts, separated by commas',
			displayOptions: { show: { ...show, sendTo: ['contacts'] } },
		},
		{
			displayName: 'Group IDs',
			name: 'groupIds',
			type: 'string',
			required: true,
			default: '',
			placeholder: 'e.g. 7, 8',
			description: 'IDs of groups whose contacts get the card, separated by commas',
			displayOptions: { show: { ...show, sendTo: ['groups'] } },
		},
	];
}

export function addressBody(
	this: IExecuteFunctions,
	itemIndex: number,
	optionalFields: IDataObject,
): IDataObject {
	const field = (name: string) => this.getNodeParameter(name, itemIndex, '') as string;
	return compact(
		snakeCaseKeys({
			firstName: field('firstName'),
			lastName: field('lastName'),
			companyName: field('companyName'),
			street: field('street'),
			zip: field('zip'),
			city: field('city'),
			countryCode: field('countryCode'),
			...optionalFields,
		}),
	);
}

export function sendToBody(this: IExecuteFunctions, itemIndex: number): IDataObject {
	const sendTo = this.getNodeParameter('sendTo', itemIndex) as string;
	if (sendTo === 'contacts') {
		const ids = this.getNodeParameter('contactIds', itemIndex);
		return { recipient_ids: parseIdList.call(this, ids, 'Contact IDs', itemIndex) };
	}
	if (sendTo === 'groups') {
		const ids = this.getNodeParameter('groupIds', itemIndex);
		return { group_ids: parseIdList.call(this, ids, 'Group IDs', itemIndex) };
	}
	const optionalFields = this.getNodeParameter(
		'additionalAddressFields',
		itemIndex,
		{},
	) as IDataObject;
	return { recipients: [addressBody.call(this, itemIndex, optionalFields)] };
}

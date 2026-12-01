import type { INodeProperties } from 'n8n-workflow';
import { returnAllFields } from '../../shared/paging';

const show = (operation: string[]) => ({ show: { resource: ['group'], operation } });

const externalIdField: INodeProperties = {
	displayName: 'External ID',
	name: 'externalId',
	type: 'string',
	default: '',
	description: 'Your own ID for this group, e.g. from your CRM',
};

export const groupDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['group'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a group' },
			{
				name: 'Delete',
				value: 'delete',
				action: 'Delete a group',
				description:
					'Delete a group; its contacts stay. Fails while an automation still uses the group.',
			},
			{ name: 'Get', value: 'get', action: 'Get a group' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many groups' },
			{ name: 'Update', value: 'update', action: 'Update a group' },
		],
		default: 'create',
	},
	{
		displayName: 'Group ID',
		name: 'groupId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 7',
		displayOptions: show(['get', 'update', 'delete']),
	},
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show(['create']),
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show(['create']),
		options: [externalIdField],
	},
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show(['update']),
		options: [externalIdField, { displayName: 'Name', name: 'name', type: 'string', default: '' }],
	},
	...returnAllFields({ resource: ['group'], operation: ['getAll'] }),
];

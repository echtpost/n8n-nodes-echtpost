import type { INodeProperties } from 'n8n-workflow';
import { addressFields, allContactFields, optionalAddressFields } from '../../shared/descriptions';
import { returnAllFields } from '../../shared/paging';

const show = (operation: string[]) => ({ show: { resource: ['contact'], operation } });

const birthdateField: INodeProperties = {
	displayName: 'Birthdate',
	name: 'birthdate',
	type: 'string',
	default: '',
	placeholder: 'e.g. 1980-05-17',
	hint: 'YYYY-MM-DD',
};

const groupIdsField: INodeProperties = {
	displayName: 'Group IDs',
	name: 'groupIds',
	type: 'string',
	default: '',
	placeholder: 'e.g. 7, 8',
	description: 'Groups to add the contact to, separated by commas',
};

export const contactDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['contact'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a contact' },
			{ name: 'Delete', value: 'delete', action: 'Delete a contact' },
			{ name: 'Get', value: 'get', action: 'Get a contact' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many contacts' },
			{ name: 'Update', value: 'update', action: 'Update a contact' },
		],
		default: 'create',
	},
	{
		displayName: 'Contact ID',
		name: 'contactId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 101',
		displayOptions: show(['get', 'update', 'delete']),
	},

	// create
	...addressFields({ resource: ['contact'], operation: ['create'] }),
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show(['create']),
		options: [birthdateField, ...optionalAddressFields, groupIdsField].sort((a, b) =>
			a.displayName.localeCompare(b.displayName),
		),
	},

	// update
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show(['update']),
		options: [birthdateField, ...allContactFields].sort((a, b) =>
			a.displayName.localeCompare(b.displayName),
		),
	},

	// getAll
	...returnAllFields({ resource: ['contact'], operation: ['getAll'] }),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: show(['getAll']),
		options: [
			{
				displayName: 'Country Code',
				name: 'countryCode',
				type: 'string',
				default: '',
				placeholder: 'e.g. de',
			},
			{
				displayName: 'External ID',
				name: 'externalId',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Group ID',
				name: 'groupId',
				type: 'string',
				default: '',
				description: 'Only contacts in this group',
			},
			{
				displayName: 'Search',
				name: 'search',
				type: 'string',
				default: '',
				description: 'Matches first name, last name, company or city',
			},
		],
	},
];

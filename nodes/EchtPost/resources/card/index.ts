import type { INodeProperties } from 'n8n-workflow';
import {
	deliveryDateField,
	fontFamilyField,
	fontSizeField,
	moveToNextPrintDateField,
	verticalTextField,
} from '../../shared/descriptions';
import { sendToFields } from '../../shared/recipients';

const show = (operation: string[]) => ({ show: { resource: ['card'], operation } });

const textField: INodeProperties = {
	displayName: 'Text',
	name: 'content',
	type: 'string',
	typeOptions: { rows: 6 },
	default: '',
	hint: '{anrede} inserts the salutation for each recipient',
};

export const cardDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['card'] } },
		options: [
			{
				name: 'Cancel',
				value: 'cancel',
				action: 'Cancel a card',
				description: 'Cancel a card that is not sent yet',
			},
			{
				name: 'Check Text Fit',
				value: 'checkTextFit',
				action: 'Check whether a text fits on a card',
				description: 'Check whether a text fits on the card at a given font',
			},
			{
				name: 'Create',
				value: 'create',
				action: 'Create a card',
				description: 'Send a card with a motive and your own text',
			},
			{
				name: 'Create From Template',
				value: 'createFromTemplate',
				action: 'Create a card from a template',
				description: 'Send a card from a saved template',
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a card',
				description: 'Get a card and its status',
			},
		],
		default: 'create',
	},

	// create
	{
		displayName: 'Motive',
		name: 'motiveId',
		type: 'resourceLocator',
		required: true,
		default: { mode: 'list', value: '' },
		description: 'The motive (front image) of the card',
		displayOptions: show(['create']),
		modes: [
			{
				displayName: 'From List',
				name: 'list',
				type: 'list',
				placeholder: 'Select a motive...',
				typeOptions: { searchListMethod: 'getMotives', searchable: true },
			},
			{
				displayName: 'By ID',
				name: 'id',
				type: 'string',
				placeholder: 'e.g. 42',
				validation: [
					{
						type: 'regex',
						properties: { regex: '^\\d+$', errorMessage: 'Motive ID must be a number' },
					},
				],
			},
		],
	},
	{
		...textField,
		description: 'Required unless the motive has no text area',
		displayOptions: show(['create']),
	},

	// createFromTemplate
	{
		displayName: 'Template Name or ID',
		name: 'templateId',
		type: 'options',
		required: true,
		typeOptions: { loadOptionsMethod: 'getTemplates' },
		default: '',
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
		hint: 'The list shows the newest 200 templates. Set older ones by ID with an expression.',
		displayOptions: show(['createFromTemplate']),
	},

	...sendToFields({ resource: ['card'], operation: ['create', 'createFromTemplate'] }),

	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show(['create']),
		options: [
			deliveryDateField,
			{
				displayName: 'Font Color',
				name: 'fontColor',
				type: 'options',
				default: 'black',
				options: [
					{ name: 'Black', value: 'black' },
					{ name: 'Blue', value: 'blue' },
				],
			},
			fontFamilyField,
			fontSizeField,
			moveToNextPrintDateField,
			{
				displayName: 'P.S.',
				name: 'contentPs',
				type: 'string',
				default: '',
				typeOptions: { maxLength: 120 },
				description:
					'One footer line. How much fits depends on the font and its size, at most 120 characters.',
			},
			{
				displayName: 'QR Code URL',
				name: 'qrCodeUrl',
				type: 'string',
				default: '',
				placeholder: 'e.g. https://example.com',
			},
			verticalTextField,
		],
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show(['createFromTemplate']),
		options: [deliveryDateField, moveToNextPrintDateField, verticalTextField],
	},

	// checkTextFit
	{
		...textField,
		required: true,
		displayOptions: show(['checkTextFit']),
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show(['checkTextFit']),
		options: [
			fontFamilyField,
			fontSizeField,
			{
				displayName: 'Sample Greeting',
				name: 'sampleGreeting',
				type: 'string',
				default: '',
				placeholder: 'e.g. Sehr geehrter Herr Mustermann',
				description: 'Salutation to put in place of {anrede} for the check',
			},
		],
	},

	// get, cancel
	{
		displayName: 'Card ID',
		name: 'cardId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 3f2a8c1e-…',
		displayOptions: show(['get', 'cancel']),
	},
];

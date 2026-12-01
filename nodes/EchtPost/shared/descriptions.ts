import type { IDisplayOptions, INodeProperties } from 'n8n-workflow';

export const greetingStyleField: INodeProperties = {
	displayName: 'Greeting Style',
	name: 'greetingStyle',
	type: 'options',
	default: 'formal',
	description: 'How the {anrede} placeholder is written for this recipient',
	options: [
		{ name: 'Custom', value: 'custom', description: 'The text in Custom Salutation' },
		{ name: 'Dear + First Name', value: 'dear_first_name', description: 'Lieber Max' },
		{ name: 'Dear + Last Name', value: 'dear_last_name', description: 'Lieber Herr Mustermann' },
		{ name: 'Formal', value: 'formal', description: 'Hallo Herr Mustermann' },
		{ name: 'Good Day + First Name', value: 'good_day_first_name', description: 'Guten Tag Max' },
		{
			name: 'Good Day + Last Name',
			value: 'good_day_last_name',
			description: 'Guten Tag Herr Mustermann',
		},
		{ name: 'Informal', value: 'informal', description: 'Hallo Max' },
		{ name: 'Official', value: 'official', description: 'Sehr geehrter Herr Mustermann' },
	],
};

const firstNameField: INodeProperties = {
	displayName: 'First Name',
	name: 'firstName',
	type: 'string',
	default: '',
};

const lastNameField: INodeProperties = {
	displayName: 'Last Name',
	name: 'lastName',
	type: 'string',
	default: '',
};

const companyField: INodeProperties = {
	displayName: 'Company',
	name: 'companyName',
	type: 'string',
	default: '',
};

const requiredAddressFields: INodeProperties[] = [
	{ displayName: 'Street', name: 'street', type: 'string', default: '' },
	{ displayName: 'ZIP', name: 'zip', type: 'string', default: '' },
	{ displayName: 'City', name: 'city', type: 'string', default: '' },
	{
		displayName: 'Country Code',
		name: 'countryCode',
		type: 'string',
		default: 'de',
		description: 'Two-letter country code (ISO 3166-1 alpha-2), e.g. de, at, ch',
	},
];

export const optionalAddressFields: INodeProperties[] = [
	{
		displayName: 'Custom Salutation',
		name: 'customSalutation',
		type: 'string',
		default: '',
		description: 'Salutation used for {anrede}. Setting it selects the Custom greeting style.',
	},
	{ displayName: 'Department', name: 'department', type: 'string', default: '' },
	{
		displayName: 'External ID',
		name: 'externalId',
		type: 'string',
		default: '',
		description: 'Your own ID for this recipient, e.g. from your CRM',
	},
	greetingStyleField,
	{ displayName: 'State Code', name: 'stateCode', type: 'string', default: '' },
	{ displayName: 'Title', name: 'title', type: 'string', default: '', placeholder: 'e.g. Dr.' },
];

/** First Name, Last Name, Company, Street, ZIP, City, Country Code, in the order the form shows them. */
export function addressFields(show: IDisplayOptions['show']): INodeProperties[] {
	return [
		firstNameField,
		lastNameField,
		companyField,
		...requiredAddressFields.map((field) => ({ ...field, required: true })),
	].map((field) => ({ ...field, displayOptions: { show } }));
}

/** All contact fields as optional collection entries, sorted for the n8n UI. */
export const allContactFields: INodeProperties[] = [
	firstNameField,
	lastNameField,
	companyField,
	...requiredAddressFields,
	...optionalAddressFields,
].sort((a, b) => a.displayName.localeCompare(b.displayName));

export const fontFamilyField: INodeProperties = {
	displayName: 'Font Family',
	name: 'fontFamily',
	type: 'options',
	default: 'architects_daughter',
	options: [
		{ name: 'Architects Daughter', value: 'architects_daughter' },
		{ name: 'Mynerve', value: 'mynerve' },
		{ name: 'Reenie Beanie', value: 'reenie_beanie' },
		{ name: 'Special Elite', value: 'special_elite' },
	],
};

export const fontSizeField: INodeProperties = {
	displayName: 'Font Size',
	name: 'fontSize',
	type: 'number',
	default: 0,
	description:
		'Leave at 0 to use the default size of the font. Allowed sizes: Architects Daughter 12–14, Reenie Beanie 15–17, Special Elite 11–13, Mynerve 12–14.',
};

export const deliveryDateField: INodeProperties = {
	displayName: 'Delivery Date',
	name: 'deliverAt',
	type: 'string',
	default: '',
	placeholder: 'e.g. 2026-12-01',
	hint: 'YYYY-MM-DD, today, tomorrow or N-days-from-now. Empty means the next business day.',
};

export const moveToNextPrintDateField: INodeProperties = {
	displayName: 'Move to Next Print Date',
	name: 'moveToNextPrintDate',
	type: 'boolean',
	default: true,
	description:
		'Whether a delivery date on a weekend or printer holiday moves to the next print date instead of failing',
};

export const verticalTextField: INodeProperties = {
	displayName: 'Vertical Text',
	name: 'contentVertical',
	type: 'string',
	default: '',
	description:
		'Text printed vertically on the back side. Your own text needs the vertical text upgrade of your account.',
};

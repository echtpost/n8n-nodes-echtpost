import type {
IExecuteFunctions,
INodeExecutionData,
INodeType,
INodeTypeDescription,
IHttpRequestOptions,
IDataObject,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

export class EchtPost implements INodeType {
description: INodeTypeDescription = {
displayName: 'EchtPost',
name: 'echtPost',
icon: 'file:echtpost.svg',
group: ['transform'],
version: 1,
subtitle: '={{$parameter["operation"]}}',
description: 'Send postcards via EchtPost API',
defaults: {
name: 'EchtPost',
},
inputs: [NodeConnectionTypes.Main],
outputs: [NodeConnectionTypes.Main],
usableAsTool: true,
credentials: [
{
name: 'echtPostApi',
required: true,
},
],
properties: [
{
displayName: 'Operation',
name: 'operation',
type: 'options',
noDataExpression: true,
options: [
{
name: 'Add Card',
value: 'addCard',
description: 'Create and send a postcard',
action: 'Add a postcard',
},
],
default: 'addCard',
},
{
displayName: 'Template ID',
name: 'templateId',
type: 'string',
default: '',
required: true,
displayOptions: {
show: {
operation: ['addCard'],
},
},
description: 'The ID of the EchtPost template to use for the postcard',
},
{
displayName: 'Recipient Name',
name: 'recipientName',
type: 'string',
default: '',
required: true,
displayOptions: {
show: {
operation: ['addCard'],
},
},
description: 'Full name of the recipient',
},
{
displayName: 'Street',
name: 'street',
type: 'string',
default: '',
required: true,
displayOptions: {
show: {
operation: ['addCard'],
},
},
description: 'Street address of the recipient',
},
{
displayName: 'Postal Code',
name: 'postalCode',
type: 'string',
default: '',
required: true,
displayOptions: {
show: {
operation: ['addCard'],
},
},
description: 'Postal code of the recipient',
},
{
displayName: 'City',
name: 'city',
type: 'string',
default: '',
required: true,
displayOptions: {
show: {
operation: ['addCard'],
},
},
description: 'City of the recipient',
},
{
displayName: 'Country',
name: 'country',
type: 'string',
default: 'DE',
required: true,
displayOptions: {
show: {
operation: ['addCard'],
},
},
description: 'Country code (e.g., DE for Germany)',
},
{
displayName: 'Confirmation Email',
name: 'confirmationEmail',
type: 'string',
default: '',
displayOptions: {
show: {
operation: ['addCard'],
},
},
description: 'Email address to receive confirmation (optional)',
},
],
};

async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
const items = this.getInputData();
const returnData: INodeExecutionData[] = [];

const operation = this.getNodeParameter('operation', 0) as string;

for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
try {
if (operation === 'addCard') {
const templateId = this.getNodeParameter('templateId', itemIndex) as string;
const recipientName = this.getNodeParameter('recipientName', itemIndex) as string;
const street = this.getNodeParameter('street', itemIndex) as string;
const postalCode = this.getNodeParameter('postalCode', itemIndex) as string;
const city = this.getNodeParameter('city', itemIndex) as string;
const country = this.getNodeParameter('country', itemIndex) as string;
const confirmationEmail = this.getNodeParameter(
'confirmationEmail',
itemIndex,
'',
) as string;

const body: IDataObject = {
template_id: templateId,
address: {
name: recipientName,
street,
postal_code: postalCode,
city,
country,
},
};

if (confirmationEmail) {
body.confirmation_email = confirmationEmail;
}

const options: IHttpRequestOptions = {
method: 'POST',
url: 'https://api.echtpost.de/v1/cards',
body,
json: true,
};

const response = await this.helpers.httpRequestWithAuthentication.call(
this,
'echtPostApi',
options,
);

returnData.push({
json: response as IDataObject,
pairedItem: itemIndex,
});
}
} catch (error) {
if (this.continueOnFail()) {
returnData.push({
json: {
error: error.message,
},
pairedItem: itemIndex,
});
} else {
if (error.context) {
error.context.itemIndex = itemIndex;
throw error;
}
throw new NodeOperationError(this.getNode(), error, {
itemIndex,
});
}
}
}

return [returnData];
}
}

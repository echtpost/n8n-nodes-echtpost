import type {
IAuthenticateGeneric,
ICredentialTestRequest,
ICredentialType,
INodeProperties,
Icon,
} from 'n8n-workflow';

export class EchtPostApi implements ICredentialType {
name = 'echtPostApi';

displayName = 'EchtPost API';

icon = 'file:echtpost.svg' as Icon;

documentationUrl = 'https://hilfe.echtpost.de/article/453/postkartenversand-uber-api-programmierschnittstelle';

properties: INodeProperties[] = [
{
displayName: 'API Key',
name: 'apiKey',
type: 'string',
typeOptions: { password: true },
default: '',
required: true,
description: 'Your EchtPost API key',
},
];

authenticate: IAuthenticateGeneric = {
type: 'generic',
properties: {
headers: {
Authorization: '=Bearer {{$credentials.apiKey}}',
},
},
};

test: ICredentialTestRequest = {
request: {
baseURL: 'https://api.echtpost.de',
url: '/v1/cards',
method: 'GET',
},
};
}

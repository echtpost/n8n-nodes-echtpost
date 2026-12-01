import type {
	ICredentialDataDecryptedObject,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	IHttpRequestOptions,
	INodeProperties,
} from 'n8n-workflow';
import { UserError } from 'n8n-workflow';

const LOCAL_HTTP_URL = /^http:\/\/(localhost|127\.0\.0\.1|[a-z0-9.-]+\.localhost)(:\d+)?(\/|$)/i;

const isAllowedBaseUrl = (baseUrl: string) =>
	/^https:\/\//i.test(baseUrl) || LOCAL_HTTP_URL.test(baseUrl);

export class EchtPostApi implements ICredentialType {
	name = 'echtPostApi';

	displayName = 'EchtPost API';

	icon: Icon = {
		light: 'file:../nodes/EchtPost/echtpost.svg',
		dark: 'file:../nodes/EchtPost/echtpost.dark.svg',
	};

	documentationUrl = 'https://api.echtpost.de/v2/docs';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			hint: 'Create a key at https://my.echtpost.de/account_settings/api_keys. A sandbox key (ep_test_…) sends no real cards.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.echtpost.de/v2',
			hint: 'Only change this to test against a non-production EchtPost instance. Must start with https://.',
		},
	];

	// The key only ever leaves n8n over https; plain http is accepted for a local development host.
	async authenticate(
		credentials: ICredentialDataDecryptedObject,
		requestOptions: IHttpRequestOptions,
	): Promise<IHttpRequestOptions> {
		if (!isAllowedBaseUrl(String(credentials.baseUrl))) {
			throw new UserError('The Base URL of the EchtPost credential must start with https://.');
		}
		requestOptions.headers = {
			...requestOptions.headers,
			'X-Api-Key': credentials.apiKey as string,
		};
		return requestOptions;
	}

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/me',
			method: 'GET',
		},
	};
}

import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	INode,
	INodeExecutionData,
} from 'n8n-workflow';
import { EchtPostApi } from '../credentials/EchtPostApi.credentials';
import { EchtPost } from '../nodes/EchtPost/EchtPost.node';

export interface FakeResponse {
	statusCode: number;
	body?: unknown;
	headers?: Record<string, string>;
}

export interface RecordedRequest {
	method: string;
	baseURL: string;
	url: string;
	headers?: IDataObject;
	qs?: IDataObject;
	body?: IDataObject;
}

const node: INode = {
	id: 'node-1',
	name: 'EchtPost',
	type: 'n8n-nodes-echtpost.echtPost',
	typeVersion: 1,
	position: [0, 0],
	parameters: {},
};

const BASE_URL = 'https://api.echtpost.de/v2';

interface FakeOptions {
	responses?: FakeResponse[];
	items?: number;
	continueOnFail?: boolean;
	baseUrl?: string;
}

/**
 * A minimal n8n execution context: node parameters come from `params` (one object for every
 * item, or one per item), HTTP calls are recorded in `requests` and answered from `responses`.
 * Like n8n, a request first runs through the credential's `authenticate`, a status of 400 or above
 * throws unless `ignoreHttpStatusErrors` is set, and only `returnFullResponse` yields the status.
 */
export function fakeContext(params: IDataObject | IDataObject[], options: FakeOptions = {}) {
	const responses = [...(options.responses ?? [])];
	const requests: RecordedRequest[] = [];
	const paramsFor = (itemIndex: number) => (Array.isArray(params) ? params[itemIndex] : params);
	const credentials = { apiKey: 'ep_test_fake', baseUrl: options.baseUrl ?? BASE_URL };

	const context = {
		getNode: () => node,
		getInputData: (): INodeExecutionData[] =>
			Array.from({ length: options.items ?? 1 }, () => ({ json: {} })),
		continueOnFail: () => options.continueOnFail ?? false,
		getCredentials: async () => credentials,
		getNodeParameter: (
			name: string,
			itemIndex: number,
			fallback?: unknown,
			parameterOptions?: { extractValue?: boolean },
		) => {
			const itemParams = paramsFor(itemIndex);
			if (!(name in itemParams)) {
				if (fallback !== undefined) return fallback;
				throw new Error(`Missing node parameter ${name}`);
			}
			const value = itemParams[name] as IDataObject | string;
			if (
				parameterOptions?.extractValue &&
				typeof value === 'object' &&
				value &&
				'value' in value
			) {
				return value.value;
			}
			return value;
		},
		helpers: {
			httpRequestWithAuthentication: async (
				credentialType: string,
				request: IHttpRequestOptions,
			) => {
				if (credentialType !== 'echtPostApi')
					throw new Error(`Unexpected credential ${credentialType}`);
				const sent = await new EchtPostApi().authenticate(credentials, { ...request });
				requests.push({
					method: sent.method as string,
					baseURL: sent.baseURL as string,
					url: String(sent.url),
					headers: sent.headers,
					qs: sent.qs,
					body: sent.body as IDataObject | undefined,
				});
				const response = responses.shift() ?? { statusCode: 200, body: {}, headers: {} };
				if (response.statusCode >= 400 && !request.ignoreHttpStatusErrors) {
					throw new Error(`Request failed with status code ${response.statusCode}`);
				}
				return request.returnFullResponse ? response : response.body;
			},
			returnJsonArray: (data: IDataObject | IDataObject[]) =>
				(Array.isArray(data) ? data : [data]).map((json) => ({ json })),
			constructExecutionMetaData: (
				items: INodeExecutionData[],
				{ itemData }: { itemData: { item: number } },
			) => items.map((item) => ({ ...item, pairedItem: itemData })),
		},
	};

	return {
		requests,
		execute: async () => new EchtPost().execute.call(context as unknown as IExecuteFunctions),
		loadOptions: context as unknown as ILoadOptionsFunctions,
	};
}

export const ok = (body: unknown, statusCode = 200): FakeResponse => ({ statusCode, body });

export const problem = (
	statusCode: number,
	body: unknown,
	headers: Record<string, string> = {},
): FakeResponse => ({ statusCode, body, headers });

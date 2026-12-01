import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	ILoadOptionsFunctions,
	RequestPath,
} from 'n8n-workflow';
import { apiError, type ApiResponse } from './errors';

const PAGE_SIZE = 100;

interface RequestOptions {
	qs?: IDataObject;
	body?: IDataObject;
	itemIndex?: number;
}

export async function echtPostApiRequest(
	this: IExecuteFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	path: RequestPath,
	{ qs, body, itemIndex }: RequestOptions = {},
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any> {
	const { baseUrl } = await this.getCredentials<{ baseUrl: string }>('echtPostApi');
	const response = (await this.helpers.httpRequestWithAuthentication.call(this, 'echtPostApi', {
		method,
		baseURL: baseUrl,
		url: path,
		qs,
		body,
		json: true,
		returnFullResponse: true,
		ignoreHttpStatusErrors: true,
	})) as ApiResponse;

	if (response.statusCode >= 400) throw apiError(this.getNode(), response, itemIndex);
	return response.body;
}

export async function echtPostApiRequestMany(
	this: IExecuteFunctions,
	path: RequestPath,
	itemIndex: number,
	qs: IDataObject = {},
): Promise<IDataObject[]> {
	const returnAll = this.getNodeParameter('returnAll', itemIndex, false) as boolean;
	const limit = returnAll ? Infinity : (this.getNodeParameter('limit', itemIndex, 50) as number);
	const perPage = Math.min(PAGE_SIZE, limit);
	const records: IDataObject[] = [];

	for (let page = 1; records.length < limit; page++) {
		const batch = (await echtPostApiRequest.call(this, 'GET', path, {
			qs: { ...qs, page, per_page: perPage },
			itemIndex,
		})) as IDataObject[];
		records.push(...batch);
		if (batch.length < perPage) break;
	}

	return records.slice(0, limit);
}

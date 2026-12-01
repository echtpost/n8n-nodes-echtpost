import type { IExecuteFunctions } from 'n8n-workflow';
import { requestPath } from 'n8n-workflow';
import { echtPostApiRequest } from '../../shared/transport';

export async function getCreditBalance(this: IExecuteFunctions, itemIndex: number) {
	return echtPostApiRequest.call(this, 'GET', requestPath`/credits`, { itemIndex });
}

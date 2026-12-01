import type { IDataObject, IExecuteFunctions } from 'n8n-workflow';
import { requestPath } from 'n8n-workflow';
import { compact, emptyToNull, snakeCaseKeys } from '../../shared/compact';
import { echtPostApiRequest, echtPostApiRequestMany } from '../../shared/transport';

const groupPath = (ctx: IExecuteFunctions, itemIndex: number) => {
	const groupId = String(ctx.getNodeParameter('groupId', itemIndex)).trim();
	return requestPath`/groups/${groupId}`;
};

export async function create(this: IExecuteFunctions, itemIndex: number) {
	const additionalFields = this.getNodeParameter('additionalFields', itemIndex, {}) as IDataObject;
	const body = compact(
		snakeCaseKeys({ name: this.getNodeParameter('name', itemIndex), ...additionalFields }),
	);
	return echtPostApiRequest.call(this, 'POST', requestPath`/groups`, { body, itemIndex });
}

export async function get(this: IExecuteFunctions, itemIndex: number) {
	return echtPostApiRequest.call(this, 'GET', groupPath(this, itemIndex), { itemIndex });
}

export async function update(this: IExecuteFunctions, itemIndex: number) {
	const updateFields = this.getNodeParameter('updateFields', itemIndex, {}) as IDataObject;
	const body = emptyToNull(snakeCaseKeys(updateFields));
	return echtPostApiRequest.call(this, 'PATCH', groupPath(this, itemIndex), { body, itemIndex });
}

export async function remove(this: IExecuteFunctions, itemIndex: number) {
	await echtPostApiRequest.call(this, 'DELETE', groupPath(this, itemIndex), { itemIndex });
	return { deleted: true };
}

export async function getAll(this: IExecuteFunctions, itemIndex: number) {
	return echtPostApiRequestMany.call(this, requestPath`/groups`, itemIndex);
}

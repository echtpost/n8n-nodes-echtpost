import type { IDataObject, IExecuteFunctions } from 'n8n-workflow';
import { requestPath } from 'n8n-workflow';
import { compact, emptyToNull, snakeCaseKeys } from '../../shared/compact';
import { addressBody, parseIdList } from '../../shared/recipients';
import { echtPostApiRequest, echtPostApiRequestMany } from '../../shared/transport';

const contactPath = (ctx: IExecuteFunctions, itemIndex: number) => {
	const contactId = String(ctx.getNodeParameter('contactId', itemIndex)).trim();
	return requestPath`/contacts/${contactId}`;
};

export async function create(this: IExecuteFunctions, itemIndex: number) {
	const { groupIds, ...optionalFields } = this.getNodeParameter(
		'additionalFields',
		itemIndex,
		{},
	) as IDataObject;
	const body = addressBody.call(this, itemIndex, optionalFields);
	if (groupIds) body.group_ids = parseIdList.call(this, groupIds, 'Group IDs', itemIndex);
	return echtPostApiRequest.call(this, 'POST', requestPath`/contacts`, { body, itemIndex });
}

export async function get(this: IExecuteFunctions, itemIndex: number) {
	return echtPostApiRequest.call(this, 'GET', contactPath(this, itemIndex), { itemIndex });
}

export async function update(this: IExecuteFunctions, itemIndex: number) {
	const updateFields = this.getNodeParameter('updateFields', itemIndex, {}) as IDataObject;
	const body = emptyToNull(snakeCaseKeys(updateFields));
	return echtPostApiRequest.call(this, 'PATCH', contactPath(this, itemIndex), { body, itemIndex });
}

export async function remove(this: IExecuteFunctions, itemIndex: number) {
	await echtPostApiRequest.call(this, 'DELETE', contactPath(this, itemIndex), { itemIndex });
	return { deleted: true };
}

export async function getAll(this: IExecuteFunctions, itemIndex: number) {
	const filters = this.getNodeParameter('filters', itemIndex, {}) as IDataObject;
	return echtPostApiRequestMany.call(
		this,
		requestPath`/contacts`,
		itemIndex,
		compact(snakeCaseKeys(filters)),
	);
}

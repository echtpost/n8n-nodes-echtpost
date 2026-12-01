import type { IDataObject, IExecuteFunctions } from 'n8n-workflow';
import { requestPath } from 'n8n-workflow';
import { compact, snakeCaseKeys } from '../../shared/compact';
import { sendToBody } from '../../shared/recipients';
import { echtPostApiRequest } from '../../shared/transport';

function splitFont(fields: IDataObject): { rest: IDataObject; font?: IDataObject } {
	const { fontFamily, fontSize, fontColor, ...rest } = fields;
	const font = compact({ family: fontFamily, size: fontSize || undefined, color: fontColor });
	return { rest, font: Object.keys(font).length > 0 ? font : undefined };
}

export async function create(this: IExecuteFunctions, itemIndex: number) {
	const motiveId = this.getNodeParameter('motiveId', itemIndex, '', { extractValue: true });
	const additionalFields = this.getNodeParameter('additionalFields', itemIndex, {}) as IDataObject;
	const { rest, font } = splitFont(additionalFields);

	const body = compact({
		motive_id: Number(motiveId),
		content: this.getNodeParameter('content', itemIndex, '') as string,
		...snakeCaseKeys(compact(rest)),
		font,
		...sendToBody.call(this, itemIndex),
	});
	return echtPostApiRequest.call(this, 'POST', requestPath`/cards`, { body, itemIndex });
}

export async function createFromTemplate(this: IExecuteFunctions, itemIndex: number) {
	const { contentVertical, ...rest } = this.getNodeParameter(
		'additionalFields',
		itemIndex,
		{},
	) as IDataObject;
	const body = compact({
		template_id: Number(this.getNodeParameter('templateId', itemIndex)),
		...snakeCaseKeys(compact(rest)),
		...sendToBody.call(this, itemIndex),
	});
	// An empty string replaces the template's vertical text; leaving the field out keeps it.
	if (contentVertical !== undefined) body.content_vertical = contentVertical;
	return echtPostApiRequest.call(this, 'POST', requestPath`/cards/from_template`, {
		body,
		itemIndex,
	});
}

export async function checkTextFit(this: IExecuteFunctions, itemIndex: number) {
	const additionalFields = this.getNodeParameter('additionalFields', itemIndex, {}) as IDataObject;
	const { rest, font } = splitFont(additionalFields);
	const body = compact({
		content: this.getNodeParameter('content', itemIndex) as string,
		...snakeCaseKeys(compact(rest)),
		font,
	});
	return echtPostApiRequest.call(this, 'POST', requestPath`/cards/preview_fit`, {
		body,
		itemIndex,
	});
}

const cardPath = (ctx: IExecuteFunctions, itemIndex: number) => {
	const cardId = String(ctx.getNodeParameter('cardId', itemIndex)).trim();
	return requestPath`/cards/${cardId}`;
};

export async function get(this: IExecuteFunctions, itemIndex: number) {
	return echtPostApiRequest.call(this, 'GET', cardPath(this, itemIndex), { itemIndex });
}

export async function cancel(this: IExecuteFunctions, itemIndex: number) {
	return echtPostApiRequest.call(this, 'DELETE', cardPath(this, itemIndex), { itemIndex });
}

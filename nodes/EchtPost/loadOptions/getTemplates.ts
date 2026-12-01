import type { ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';
import { requestPath } from 'n8n-workflow';
import { echtPostApiRequest } from '../shared/transport';

interface Template {
	id: number;
	name: string;
}

export async function getTemplates(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const templates = (await echtPostApiRequest.call(this, 'GET', requestPath`/templates`, {
		qs: { per_page: 200 },
	})) as Template[];

	return templates.map((template) => ({ name: template.name, value: template.id }));
}

import type { ILoadOptionsFunctions, INodeListSearchResult } from 'n8n-workflow';
import { requestPath } from 'n8n-workflow';
import { echtPostApiRequest } from '../shared/transport';

const PER_PAGE = 100;

interface Motive {
	id: number;
	name: string;
	url?: string | null;
}

export async function getMotives(
	this: ILoadOptionsFunctions,
	filter?: string,
	paginationToken?: string,
): Promise<INodeListSearchResult> {
	const page = paginationToken ? Number(paginationToken) : 1;
	const qs = { page, per_page: PER_PAGE, ...(filter ? { search: filter } : {}) };
	const motives = (await echtPostApiRequest.call(this, 'GET', requestPath`/motives`, {
		qs,
	})) as Motive[];

	return {
		results: motives.map((motive) => ({
			name: motive.name,
			value: String(motive.id),
			url: motive.url ?? undefined,
		})),
		paginationToken: motives.length === PER_PAGE ? String(page + 1) : undefined,
	};
}

import { describe, expect, it } from 'vitest';
import { EchtPostApi } from '../credentials/EchtPostApi.credentials';
import { getMotives } from '../nodes/EchtPost/listSearch/getMotives';
import { getTemplates } from '../nodes/EchtPost/loadOptions/getTemplates';
import { fakeContext, ok } from './helpers';

const motives = (count: number) =>
	Array.from({ length: count }, (_, index) => ({
		id: index + 1,
		name: `Motive ${index + 1}`,
		url: `https://www.echtpost.de/motive/${index + 1}`,
	}));

describe('Motive list', () => {
	it('searches and returns a next page token for a full page', async () => {
		const { requests, loadOptions } = fakeContext({}, { responses: [ok(motives(100))] });

		const result = await getMotives.call(loadOptions, 'Ostern', '2');

		expect(requests[0]).toMatchObject({
			method: 'GET',
			url: '/motives',
			qs: { search: 'Ostern', page: 2, per_page: 100 },
		});
		expect(result.results[0]).toEqual({
			name: 'Motive 1',
			value: '1',
			url: 'https://www.echtpost.de/motive/1',
		});
		expect(result.paginationToken).toBe('3');
	});

	it('returns no token for the last page', async () => {
		const { requests, loadOptions } = fakeContext({}, { responses: [ok(motives(3))] });

		const result = await getMotives.call(loadOptions);

		expect(requests[0].qs).toEqual({ page: 1, per_page: 100 });
		expect(result.paginationToken).toBeUndefined();
	});
});

describe('Template dropdown', () => {
	it('maps name and id of the newest 200 templates', async () => {
		const { requests, loadOptions } = fakeContext(
			{},
			{ responses: [ok([{ id: 12, name: 'Weihnachten 2026', motive_id: 42 }])] },
		);

		const options = await getTemplates.call(loadOptions);

		expect(requests[0]).toMatchObject({ method: 'GET', url: '/templates', qs: { per_page: 200 } });
		expect(options).toEqual([{ name: 'Weihnachten 2026', value: 12 }]);
	});
});

describe('EchtPost API credential', () => {
	const credential = new EchtPostApi();

	const request = { url: '/me', headers: { Accept: 'application/json' } };

	it('sends the key in the X-Api-Key header', async () => {
		const sent = await credential.authenticate(
			{ apiKey: 'ep_test_fake', baseUrl: 'https://api.echtpost.de/v2' },
			request,
		);

		expect(sent.headers).toEqual({ Accept: 'application/json', 'X-Api-Key': 'ep_test_fake' });
	});

	it.each(['http://api.echtpost.de/v2', 'http://localhost.example.com/v2', 'api.echtpost.de/v2'])(
		'refuses to send the key to %s',
		async (baseUrl) => {
			await expect(
				credential.authenticate({ apiKey: 'ep_test_fake', baseUrl }, request),
			).rejects.toThrow('The Base URL of the EchtPost credential must start with https://.');
		},
	);

	it.each(['http://localhost:3100/v2', 'http://api.example.localhost:3100/v2', 'http://127.0.0.1/v2'])(
		'accepts plain http for the local host %s',
		async (baseUrl) => {
			const sent = await credential.authenticate({ apiKey: 'ep_test_fake', baseUrl }, request);

			expect(sent.headers).toMatchObject({ 'X-Api-Key': 'ep_test_fake' });
		},
	);

	it('tests the key with GET /me on the base URL', () => {
		expect(credential.test.request).toEqual({
			baseURL: '={{$credentials.baseUrl}}',
			url: '/me',
			method: 'GET',
		});
	});

	it('defaults to the production API', () => {
		const baseUrl = credential.properties.find((property) => property.name === 'baseUrl');
		expect(baseUrl?.default).toBe('https://api.echtpost.de/v2');
	});
});

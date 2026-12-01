import { describe, expect, it } from 'vitest';
import { EchtPost } from '../nodes/EchtPost/EchtPost.node';
import { fakeContext, ok } from './helpers';

const contact = {
	id: 101,
	first_name: 'Jane',
	last_name: 'Doe',
	city: 'Berlin',
	country_code: 'de',
};
const group = { id: 7, name: 'Kunden', external_id: null, recipient_count: 2 };
const records = (count: number, start = 1) =>
	Array.from({ length: count }, (_, index) => ({ id: start + index }));

describe('Contact', () => {
	it('creates a contact with groups', async () => {
		const { requests, execute } = fakeContext(
			{
				resource: 'contact',
				operation: 'create',
				firstName: 'Jane',
				lastName: 'Doe',
				companyName: 'Acme',
				street: 'Musterstr. 1',
				zip: '10115',
				city: 'Berlin',
				countryCode: 'de',
				additionalFields: { birthdate: '1980-05-17', externalId: 'crm-1', groupIds: '7,8' },
			},
			{ responses: [ok(contact, 201)] },
		);

		await execute();

		expect(requests[0]).toMatchObject({
			method: 'POST',
			url: '/contacts',
			body: {
				first_name: 'Jane',
				last_name: 'Doe',
				company_name: 'Acme',
				street: 'Musterstr. 1',
				zip: '10115',
				city: 'Berlin',
				country_code: 'de',
				birthdate: '1980-05-17',
				external_id: 'crm-1',
				group_ids: [7, 8],
			},
		});
	});

	it('creates a company-only contact without a last name', async () => {
		const { requests, execute } = fakeContext(
			{
				resource: 'contact',
				operation: 'create',
				firstName: '',
				lastName: '',
				companyName: 'Acme GmbH',
				street: 'Musterstr. 1',
				zip: '10115',
				city: 'Berlin',
				countryCode: 'de',
				additionalFields: {},
			},
			{ responses: [ok(contact, 201)] },
		);

		await execute();

		expect(requests[0].body).toEqual({
			company_name: 'Acme GmbH',
			street: 'Musterstr. 1',
			zip: '10115',
			city: 'Berlin',
			country_code: 'de',
		});
	});

	it('requires only the postal fields on the address form', () => {
		const required = new EchtPost().description.properties
			.filter((field) => field.displayOptions?.show?.resource?.includes('contact'))
			.filter((field) => field.displayOptions?.show?.operation?.includes('create'))
			.filter((field) => field.required)
			.map((field) => field.name);

		expect(required).toEqual(['street', 'zip', 'city', 'countryCode']);
	});

	it('gets a contact', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'contact', operation: 'get', contactId: '101' },
			{ responses: [ok(contact)] },
		);

		await execute();

		expect(requests[0]).toMatchObject({ method: 'GET', url: '/contacts/101' });
	});

	it('trims spaces around the contact ID', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'contact', operation: 'get', contactId: ' 101 ' },
			{ responses: [ok(contact)] },
		);

		await execute();

		expect(requests[0]).toMatchObject({ method: 'GET', url: '/contacts/101' });
	});

	it('accepts a contact ID that an expression resolved to a number', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'contact', operation: 'get', contactId: 101 },
			{ responses: [ok(contact)] },
		);

		await execute();

		expect(requests[0].url).toBe('/contacts/101');
	});

	it('updates only the fields that are set and sends cleared ones as null', async () => {
		const { requests, execute } = fakeContext(
			{
				resource: 'contact',
				operation: 'update',
				contactId: '101',
				updateFields: { city: 'Hamburg', companyName: '', externalId: '' },
			},
			{ responses: [ok(contact)] },
		);

		await execute();

		expect(requests[0]).toMatchObject({ method: 'PATCH', url: '/contacts/101' });
		expect(requests[0].body).toEqual({ city: 'Hamburg', company_name: null, external_id: null });
	});

	it('deletes a contact', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'contact', operation: 'delete', contactId: '101' },
			{ responses: [{ statusCode: 204, body: '' }] },
		);

		const [output] = await execute();

		expect(requests[0]).toMatchObject({ method: 'DELETE', url: '/contacts/101' });
		expect(output[0].json).toEqual({ deleted: true });
	});

	it('returns all contacts page by page until a short page', async () => {
		const { requests, execute } = fakeContext(
			{
				resource: 'contact',
				operation: 'getAll',
				returnAll: true,
				filters: { search: 'Doe', groupId: '7', countryCode: '' },
			},
			{ responses: [ok(records(100)), ok(records(30, 101))] },
		);

		const [output] = await execute();

		expect(requests.map((request) => request.qs)).toEqual([
			{ search: 'Doe', group_id: '7', page: 1, per_page: 100 },
			{ search: 'Doe', group_id: '7', page: 2, per_page: 100 },
		]);
		expect(output).toHaveLength(130);
		expect(output[129]).toEqual({ json: { id: 130 }, pairedItem: { item: 0 } });
	});

	it('stops at the limit and asks for no more than needed', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'contact', operation: 'getAll', returnAll: false, limit: 20 },
			{ responses: [ok(records(20))] },
		);

		const [output] = await execute();

		expect(requests).toHaveLength(1);
		expect(requests[0].qs).toEqual({ page: 1, per_page: 20 });
		expect(output).toHaveLength(20);
	});

	it('stops after the page that reaches a limit above 100', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'contact', operation: 'getAll', returnAll: false, limit: 150 },
			{ responses: [ok(records(100)), ok(records(100, 101))] },
		);

		const [output] = await execute();

		expect(requests).toHaveLength(2);
		expect(output).toHaveLength(150);
	});
});

describe('Group', () => {
	it('creates a group', async () => {
		const { requests, execute } = fakeContext(
			{
				resource: 'group',
				operation: 'create',
				name: 'Kunden',
				additionalFields: { externalId: 'g-1' },
			},
			{ responses: [ok(group, 201)] },
		);

		await execute();

		expect(requests[0]).toMatchObject({
			method: 'POST',
			url: '/groups',
			body: { name: 'Kunden', external_id: 'g-1' },
		});
	});

	it('gets a group', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'group', operation: 'get', groupId: '7' },
			{ responses: [ok(group)] },
		);

		await execute();

		expect(requests[0]).toMatchObject({ method: 'GET', url: '/groups/7' });
	});

	it('trims spaces around the group ID', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'group', operation: 'get', groupId: ' 7 ' },
			{ responses: [ok(group)] },
		);

		await execute();

		expect(requests[0]).toMatchObject({ method: 'GET', url: '/groups/7' });
	});

	it('accepts a group ID that an expression resolved to a number', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'group', operation: 'get', groupId: 7 },
			{ responses: [ok(group)] },
		);

		await execute();

		expect(requests[0].url).toBe('/groups/7');
	});

	it('updates a group', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'group', operation: 'update', groupId: '7', updateFields: { name: 'Partner' } },
			{ responses: [ok(group)] },
		);

		await execute();

		expect(requests[0]).toMatchObject({
			method: 'PATCH',
			url: '/groups/7',
			body: { name: 'Partner' },
		});
	});

	it('clears the external ID of a group', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'group', operation: 'update', groupId: '7', updateFields: { externalId: '' } },
			{ responses: [ok(group)] },
		);

		await execute();

		expect(requests[0].body).toEqual({ external_id: null });
	});

	it('deletes a group', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'group', operation: 'delete', groupId: '7' },
			{ responses: [{ statusCode: 204, body: '' }] },
		);

		const [output] = await execute();

		expect(requests[0]).toMatchObject({ method: 'DELETE', url: '/groups/7' });
		expect(output[0].json).toEqual({ deleted: true });
	});

	it('lists groups', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'group', operation: 'getAll', returnAll: false, limit: 50 },
			{ responses: [ok([group])] },
		);

		const [output] = await execute();

		expect(requests[0]).toMatchObject({
			method: 'GET',
			url: '/groups',
			qs: { page: 1, per_page: 50 },
		});
		expect(output).toEqual([{ json: group, pairedItem: { item: 0 } }]);
	});
});

describe('Account', () => {
	it('gets the credit balance', async () => {
		const credits = {
			credits_eur: '14.50',
			cards_regular: 29,
			cards_foreign: 14,
			currency: 'EUR',
			price_per_card_eur: '0.99',
			price_per_foreign_card_eur: '1.49',
		};
		const { requests, execute } = fakeContext(
			{ resource: 'account', operation: 'getCreditBalance' },
			{ responses: [ok(credits)] },
		);

		const [output] = await execute();

		expect(requests[0]).toMatchObject({ method: 'GET', url: '/credits' });
		expect(output[0].json).toEqual(credits);
	});
});

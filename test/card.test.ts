import { describe, expect, it } from 'vitest';
import { fakeContext, ok } from './helpers';

const card = {
	id: '3f2a8c1e-9b7d-4c1a-8e2f-0a1b2c3d4e5f',
	motive_id: 42,
	status: 'pending',
	type: 'CardSingle',
	cancelable: true,
};

const motive = { __rl: true, mode: 'list', value: '42' };

const address = {
	sendTo: 'address',
	firstName: 'Jane',
	lastName: 'Doe',
	companyName: '',
	street: 'Musterstr. 1',
	zip: '10115',
	city: 'Berlin',
	countryCode: 'de',
};

describe('Card', () => {
	it('creates a card for one address and leaves out empty fields', async () => {
		const { requests, execute } = fakeContext(
			{
				resource: 'card',
				operation: 'create',
				motiveId: motive,
				content: '{anrede},\nfrohe Ostern.',
				...address,
				additionalAddressFields: { greetingStyle: 'formal', title: '' },
				additionalFields: {
					contentPs: 'Bis bald',
					deliverAt: 'tomorrow',
					moveToNextPrintDate: false,
					fontFamily: 'architects_daughter',
					fontSize: 13,
					qrCodeUrl: '',
				},
			},
			{ responses: [ok(card, 201)] },
		);

		const [output] = await execute();

		expect(requests).toEqual([
			{
				method: 'POST',
				baseURL: 'https://api.echtpost.de/v2',
				url: '/cards',
				headers: { 'X-Api-Key': 'ep_test_fake' },
				qs: undefined,
				body: {
					motive_id: 42,
					content: '{anrede},\nfrohe Ostern.',
					content_ps: 'Bis bald',
					deliver_at: 'tomorrow',
					move_to_next_print_date: false,
					font: { family: 'architects_daughter', size: 13 },
					recipients: [
						{
							first_name: 'Jane',
							last_name: 'Doe',
							street: 'Musterstr. 1',
							zip: '10115',
							city: 'Berlin',
							country_code: 'de',
							greeting_style: 'formal',
						},
					],
				},
			},
		]);
		expect(output).toEqual([{ json: card, pairedItem: { item: 0 } }]);
	});

	it('creates a card for saved contacts', async () => {
		const { requests, execute } = fakeContext(
			{
				resource: 'card',
				operation: 'create',
				motiveId: { __rl: true, mode: 'id', value: '7' },
				content: 'Hallo',
				sendTo: 'contacts',
				contactIds: '101, 102',
			},
			{ responses: [ok(card, 201)] },
		);

		await execute();

		expect(requests[0].body).toEqual({ motive_id: 7, content: 'Hallo', recipient_ids: [101, 102] });
	});

	it('creates a card for groups', async () => {
		const { requests, execute } = fakeContext(
			{
				resource: 'card',
				operation: 'create',
				motiveId: motive,
				content: '',
				sendTo: 'groups',
				groupIds: 8,
			},
			{ responses: [ok(card, 201)] },
		);

		await execute();

		expect(requests[0].body).toEqual({ motive_id: 42, group_ids: [8] });
	});

	it('creates a card from a template', async () => {
		const { requests, execute } = fakeContext(
			{
				resource: 'card',
				operation: 'createFromTemplate',
				templateId: 12,
				sendTo: 'contacts',
				contactIds: '101',
				additionalFields: { deliverAt: '5-days-from-now', contentVertical: '' },
			},
			{ responses: [ok(card, 201)] },
		);

		await execute();

		expect(requests[0]).toMatchObject({
			method: 'POST',
			url: '/cards/from_template',
			body: {
				template_id: 12,
				deliver_at: '5-days-from-now',
				content_vertical: '',
				recipient_ids: [101],
			},
		});
	});

	it('keeps the template vertical text when the field is not set', async () => {
		const { requests, execute } = fakeContext(
			{
				resource: 'card',
				operation: 'createFromTemplate',
				templateId: 12,
				sendTo: 'contacts',
				contactIds: '101',
				additionalFields: { deliverAt: '' },
			},
			{ responses: [ok(card, 201)] },
		);

		await execute();

		expect(requests[0].body).toEqual({ template_id: 12, recipient_ids: [101] });
	});

	it('checks whether a text fits', async () => {
		const fit = {
			fits: false,
			lines_used: 20,
			max_lines: 18,
			overflow_line: 19,
			suggested_font_size: 12,
		};
		const { requests, execute } = fakeContext(
			{
				resource: 'card',
				operation: 'checkTextFit',
				content: 'Liebe Grüße aus Berlin',
				additionalFields: { sampleGreeting: 'Hallo Max', fontFamily: 'reenie_beanie' },
			},
			{ responses: [ok(fit)] },
		);

		const [output] = await execute();

		expect(requests[0]).toMatchObject({
			method: 'POST',
			url: '/cards/preview_fit',
			body: {
				content: 'Liebe Grüße aus Berlin',
				sample_greeting: 'Hallo Max',
				font: { family: 'reenie_beanie' },
			},
		});
		expect(output[0].json).toEqual(fit);
	});

	it('leaves out a font size of 0 so the API picks the size for the font', async () => {
		const { requests, execute } = fakeContext(
			{
				resource: 'card',
				operation: 'checkTextFit',
				content: 'Liebe Grüße aus Berlin',
				additionalFields: { fontFamily: 'reenie_beanie', fontSize: 0 },
			},
			{ responses: [ok({ fits: true })] },
		);

		await execute();

		expect(requests[0].body).toEqual({
			content: 'Liebe Grüße aus Berlin',
			font: { family: 'reenie_beanie' },
		});
	});

	it('gets a card', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'card', operation: 'get', cardId: card.id },
			{ responses: [ok(card)] },
		);

		await execute();

		expect(requests[0]).toMatchObject({ method: 'GET', url: `/cards/${card.id}` });
	});

	it('trims spaces around the card ID', async () => {
		const { requests, execute } = fakeContext(
			{ resource: 'card', operation: 'cancel', cardId: ` ${card.id} ` },
			{ responses: [ok({ id: card.id }, 202)] },
		);

		await execute();

		expect(requests[0]).toMatchObject({ method: 'DELETE', url: `/cards/${card.id}` });
	});

	it('cancels a card and returns the 202 body', async () => {
		const accepted = { id: card.id, status: 'canceled', cancelable: false };
		const { requests, execute } = fakeContext(
			{ resource: 'card', operation: 'cancel', cardId: card.id },
			{ responses: [ok(accepted, 202)] },
		);

		const [output] = await execute();

		expect(requests[0]).toMatchObject({ method: 'DELETE', url: `/cards/${card.id}` });
		expect(output[0].json).toEqual(accepted);
	});
});

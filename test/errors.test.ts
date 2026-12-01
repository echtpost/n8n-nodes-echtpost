import { NodeApiError, NodeOperationError } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';
import { fakeContext, ok, problem } from './helpers';

const getCard = { resource: 'card', operation: 'get', cardId: 'abc' };

describe('Errors', () => {
	it('shows the detail and each field error of a 422', async () => {
		const { execute } = fakeContext(getCard, {
			responses: [
				problem(422, {
					type: 'https://api.echtpost.de/v2/errors/validation-failed',
					title: 'Validation failed',
					status: 422,
					detail: 'Motive 42 has no print area for content_ps.',
					errors: [
						{ path: 'content_ps', code: 'not_available_for_motive', message: 'Not available' },
					],
				}),
			],
		});

		const error = await execute().catch((thrown: unknown) => thrown);

		expect(error).toBeInstanceOf(NodeApiError);
		expect(error).toMatchObject({
			message: 'Motive 42 has no print area for content_ps. content_ps: Not available',
			httpCode: '422',
		});
	});

	it('points to the API key page on 401', async () => {
		const { execute } = fakeContext(getCard, {
			responses: [
				problem(401, { title: 'Authentication required', detail: 'Send a valid API key.' }),
			],
		});

		await expect(execute()).rejects.toThrow(
			'Your EchtPost API key is invalid or was deleted. Create a new key at https://my.echtpost.de/account_settings/api_keys.',
		);
	});

	it('adds the Retry-After seconds on 429', async () => {
		const { execute } = fakeContext(getCard, {
			responses: [
				problem(
					429,
					{ title: 'Too many requests', detail: 'Rate limit reached.' },
					{ 'retry-after': '30' },
				),
			],
		});

		await expect(execute()).rejects.toThrow('Rate limit reached. Retry after 30 seconds.');
	});

	it('passes the detail of a 409 through unchanged', async () => {
		const { execute } = fakeContext(getCard, {
			responses: [
				problem(409, '{"title":"Card not cancelable","detail":"This card is already sent."}'),
			],
		});

		await expect(execute()).rejects.toThrow('This card is already sent.');
	});

	it('falls back to the status for a non-JSON body', async () => {
		const { execute } = fakeContext(getCard, {
			responses: [problem(502, '<html>Bad Gateway</html>')],
		});

		await expect(execute()).rejects.toThrow('EchtPost answered with HTTP 502.');
	});

	it('turns a failing item into an error item and goes on with Continue On Fail', async () => {
		const { requests, execute } = fakeContext(
			[
				{ ...getCard, cardId: 'missing' },
				{ ...getCard, cardId: 'found' },
			],
			{
				items: 2,
				continueOnFail: true,
				responses: [
					problem(404, { title: 'Not found', detail: 'Card not found.' }),
					ok({ id: 'found' }),
				],
			},
		);

		const [output] = await execute();

		expect(requests).toHaveLength(2);
		expect(output).toEqual([
			{ json: { error: 'Card not found.' }, pairedItem: { item: 0 } },
			{ json: { id: 'found' }, pairedItem: { item: 1 } },
		]);
	});

	it('sends no request and no key to a base URL without https', async () => {
		const { requests, execute } = fakeContext(getCard, { baseUrl: 'http://api.echtpost.de/v2' });

		await expect(execute()).rejects.toThrow(
			'The Base URL of the EchtPost credential must start with https://.',
		);
		expect(requests).toHaveLength(0);
	});

	it('rejects a contact ID list with a non-number before any request', async () => {
		const { requests, execute } = fakeContext({
			resource: 'card',
			operation: 'create',
			motiveId: { __rl: true, mode: 'id', value: '42' },
			content: 'Hallo',
			sendTo: 'contacts',
			contactIds: '101, abc',
		});

		const error = await execute().catch((thrown: unknown) => thrown);

		expect(error).toBeInstanceOf(NodeOperationError);
		expect(error).toMatchObject({ message: 'Contact IDs must be numbers separated by commas.' });
		expect(requests).toHaveLength(0);
	});

	it('rejects a group ID list with a non-number', async () => {
		const { requests, execute } = fakeContext({
			resource: 'card',
			operation: 'create',
			motiveId: { __rl: true, mode: 'id', value: '42' },
			content: 'Hallo',
			sendTo: 'groups',
			groupIds: '7;8',
		});

		await expect(execute()).rejects.toThrow('Group IDs must be numbers separated by commas.');
		expect(requests).toHaveLength(0);
	});
});

import type { INode, JsonObject } from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

export interface ApiResponse {
	statusCode: number;
	headers?: Record<string, unknown>;
	body?: unknown;
}

interface ProblemDetails {
	title?: string;
	detail?: string;
	errors?: Array<{ path?: string; message?: string }>;
}

const INVALID_KEY_MESSAGE =
	'Your EchtPost API key is invalid or was deleted. Create a new key at https://my.echtpost.de/account_settings/api_keys.';

function parseProblem(body: unknown): ProblemDetails | undefined {
	if (body && typeof body === 'object') return body as ProblemDetails;
	if (typeof body !== 'string') return undefined;
	try {
		const parsed: unknown = JSON.parse(body);
		return parsed && typeof parsed === 'object' ? (parsed as ProblemDetails) : undefined;
	} catch {
		return undefined;
	}
}

function retryAfter(response: ApiResponse): string | undefined {
	const header = response.headers?.['retry-after'];
	return header === undefined || header === ''
		? undefined
		: `Retry after ${String(header)} seconds.`;
}

export function problemMessage(response: ApiResponse): string {
	if (response.statusCode === 401) return INVALID_KEY_MESSAGE;

	const fallback = `EchtPost answered with HTTP ${response.statusCode}.`;
	const problem = parseProblem(response.body);
	const fieldErrors = (problem?.errors ?? [])
		.map((error) => [error.path, error.message].filter(Boolean).join(': '))
		.filter(Boolean);
	const parts = [problem?.detail ?? problem?.title ?? fallback, ...fieldErrors];
	if (response.statusCode === 429) parts.push(retryAfter(response) ?? '');

	return parts.filter(Boolean).join(' ');
}

export function apiError(node: INode, response: ApiResponse, itemIndex?: number): NodeApiError {
	return new NodeApiError(node, (parseProblem(response.body) ?? {}) as JsonObject, {
		message: problemMessage(response),
		httpCode: String(response.statusCode),
		itemIndex,
	});
}

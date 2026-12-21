// One way to call booking-api, whichever server answers: the simulation in this page, or a real
// booking-api running on the visitor's machine. Every call is reported to the HTTP log.
import { mockFetch } from './mock';
import { isProblem, type ApiRequest, type ApiResponse, type Method, type Problem } from './types';

export type Server = { kind: 'simulated' } | { kind: 'local'; baseUrl: string };

export interface Exchange {
	id: number;
	request: ApiRequest;
	response: ApiResponse | null;
	/** Network failure (server off, CORS), when there is no response at all. */
	failure: string | null;
	ms: number;
	/** Several requests sent together, shown as one entry. */
	group?: { label: string; count: number; statuses: Record<number, number> };
}

const SERVER_KEY = 'agenda.server';
let counter = 0;
const listeners = new Set<(exchange: Exchange) => void>();

export function onExchange(listener: (exchange: Exchange) => void): void {
	listeners.add(listener);
}

function report(exchange: Exchange): void {
	for (const listener of listeners) listener(exchange);
}

export function currentServer(): Server {
	const saved = localStorage.getItem(SERVER_KEY);
	return saved ? { kind: 'local', baseUrl: saved } : { kind: 'simulated' };
}

export function useServer(server: Server): void {
	if (server.kind === 'local') localStorage.setItem(SERVER_KEY, server.baseUrl.replace(/\/$/, ''));
	else localStorage.removeItem(SERVER_KEY);
}

async function httpFetch(baseUrl: string, request: ApiRequest): Promise<ApiResponse> {
	const headers: Record<string, string> = { Accept: 'application/json' };
	if (request.token) headers.Authorization = `Bearer ${request.token}`;
	if (request.body !== undefined) headers['Content-Type'] = 'application/json';
	const response = await fetch(baseUrl + request.path, {
		method: request.method,
		headers,
		body: request.body === undefined ? null : JSON.stringify(request.body),
	});
	const raw = await response.text();
	const location = response.headers.get('Location');
	return {
		status: response.status,
		body: raw ? (JSON.parse(raw) as unknown) : null,
		headers: location ? { Location: location } : {},
	};
}

async function send(
	request: ApiRequest,
): Promise<{ response: ApiResponse | null; failure: string | null; ms: number }> {
	const server = currentServer();
	const started = performance.now();
	try {
		const response =
			server.kind === 'local' ? await httpFetch(server.baseUrl, request) : await mockFetch(request);
		return { response, failure: null, ms: Math.round(performance.now() - started) };
	} catch (error) {
		const failure = error instanceof Error ? error.message : String(error);
		return { response: null, failure, ms: Math.round(performance.now() - started) };
	}
}

export class ApiFailure extends Error {
	constructor(
		readonly status: number,
		readonly problem: Problem | null,
	) {
		super(
			problem?.detail ?? (status === 0 ? 'Sem resposta do servidor' : `HTTP ${String(status)}`),
		);
	}
}

/** Sends one request, logs it, and returns the body or throws an ApiFailure. */
export async function call<T>(
	method: Method,
	path: string,
	options: { token?: string; body?: unknown } = {},
): Promise<T> {
	const request: ApiRequest = { method, path, token: options.token, body: options.body };
	const { response, failure, ms } = await send(request);
	report({ id: ++counter, request, response, failure, ms });
	if (!response) throw new ApiFailure(0, null);
	if (response.status >= 400)
		throw new ApiFailure(response.status, isProblem(response.body) ? response.body : null);
	return response.body as T;
}

/** Sends the same kind of request many times at once and logs them as one entry. */
export async function callTogether(
	label: string,
	requests: ApiRequest[],
): Promise<(ApiResponse | null)[]> {
	const started = performance.now();
	const results = await Promise.all(requests.map((request) => send(request)));
	const statuses: Record<number, number> = {};
	for (const { response } of results) {
		const status = response?.status ?? 0;
		statuses[status] = (statuses[status] ?? 0) + 1;
	}
	const sample = results.find((r) => r.response && r.response.status >= 400) ?? results[0];
	report({
		id: ++counter,
		request: requests[0] ?? { method: 'POST', path: '' },
		response: sample?.response ?? null,
		failure: sample?.failure ?? null,
		ms: Math.round(performance.now() - started),
		group: { label, count: requests.length, statuses },
	});
	return results.map((r) => r.response);
}

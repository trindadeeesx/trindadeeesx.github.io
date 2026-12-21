// One way to call an API, whichever server answers: a simulation running in the page, or the
// real Java project on the visitor's machine. Every call is reported to the HTTP log.

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiRequest {
	method: Method;
	/** Path with the query string, e.g. `/api/v1/bookings?date=2026-12-21`. */
	path: string;
	token?: string | undefined;
	body?: unknown;
	/** Extra request headers, such as `Idempotency-Key`. */
	headers?: Record<string, string> | undefined;
	/** Which service answers, for projects with more than one (order-service, payment-service). */
	service?: string | undefined;
}

export interface ApiResponse {
	status: number;
	body: unknown;
	headers: Record<string, string>;
}

export type Simulation = (request: ApiRequest) => Promise<ApiResponse>;

export type Server = { kind: 'simulated' } | { kind: 'local'; urls: Record<string, string> };

export interface Exchange {
	id: number;
	request: ApiRequest;
	response: ApiResponse | null;
	/** Network failure (server off, CORS), when there is no response at all. */
	failure: string | null;
	ms: number;
	/** Several requests sent together, shown as one entry. */
	group?: { label: string; count: number; statuses: Record<number, number> };
	/** A server-sent event that arrived on an open stream, not a request. */
	event?: { name: string; data: unknown };
}

/** An error answer. `code` is the API's stable error code when it sends one. */
export class ApiFailure extends Error {
	readonly code: string | null;
	readonly detail: string | null;

	constructor(
		readonly status: number,
		readonly body: unknown,
	) {
		const fields = (typeof body === 'object' && body !== null ? body : {}) as Record<
			string,
			unknown
		>;
		const code = typeof fields.code === 'string' ? fields.code : null;
		const detail =
			typeof fields.detail === 'string'
				? fields.detail
				: typeof fields.error === 'string'
					? fields.error
					: null;
		super(detail ?? (status === 0 ? 'Sem resposta do servidor' : `HTTP ${String(status)}`));
		this.code = code;
		this.detail = detail;
	}
}

export interface ClientOptions {
	/** localStorage key that remembers the chosen server. */
	storageKey: string;
	/** Default address of each service when it runs locally; the first one is the main one. */
	services: Record<string, string>;
	simulate: Simulation;
}

export type Client = ReturnType<typeof createClient>;

export function createClient({ storageKey, services, simulate }: ClientOptions) {
	const listeners = new Set<(exchange: Exchange) => void>();
	const mainService = Object.keys(services)[0] ?? 'api';
	let counter = 0;

	function report(exchange: Omit<Exchange, 'id'>): void {
		const entry = { ...exchange, id: ++counter };
		for (const listener of listeners) listener(entry);
	}

	function currentServer(): Server {
		try {
			const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as unknown;
			if (saved && typeof saved === 'object')
				return { kind: 'local', urls: { ...services, ...(saved as Record<string, string>) } };
		} catch {
			// An old or broken value: fall back to the simulation.
		}
		return { kind: 'simulated' };
	}

	function useServer(server: Server): void {
		if (server.kind === 'simulated') {
			localStorage.removeItem(storageKey);
			return;
		}
		const urls = Object.fromEntries(
			Object.entries(server.urls).map(([name, url]) => [name, url.replace(/\/$/, '')]),
		);
		localStorage.setItem(storageKey, JSON.stringify(urls));
	}

	function urlOf(server: Server, request: ApiRequest): string {
		if (server.kind === 'simulated') return request.path;
		return (server.urls[request.service ?? mainService] ?? '') + request.path;
	}

	async function httpFetch(url: string, request: ApiRequest): Promise<ApiResponse> {
		const headers: Record<string, string> = { Accept: 'application/json', ...request.headers };
		if (request.token) headers.Authorization = `Bearer ${request.token}`;
		if (request.body !== undefined) headers['Content-Type'] = 'application/json';
		const response = await fetch(url, {
			method: request.method,
			headers,
			body: request.body === undefined ? null : JSON.stringify(request.body),
		});
		const raw = await response.text();
		const answered: Record<string, string> = {};
		response.headers.forEach((value, name) => {
			if (!/^(content-|date|vary|cache-|pragma|expires|x-content|x-frame|x-xss)/i.test(name))
				answered[name.replace(/(^|-)([a-z])/g, (m) => m.toUpperCase())] = value;
		});
		return { status: response.status, body: parse(raw), headers: answered };
	}

	async function send(
		request: ApiRequest,
	): Promise<{ response: ApiResponse | null; failure: string | null; ms: number }> {
		const server = currentServer();
		const started = performance.now();
		try {
			const response =
				server.kind === 'local'
					? await httpFetch(urlOf(server, request), request)
					: await simulate(request);
			return { response, failure: null, ms: Math.round(performance.now() - started) };
		} catch (error) {
			const failure = error instanceof Error ? error.message : String(error);
			return { response: null, failure, ms: Math.round(performance.now() - started) };
		}
	}

	/** Sends one request, logs it, and returns the whole response or throws an ApiFailure. */
	async function exchange(request: ApiRequest): Promise<ApiResponse> {
		const { response, failure, ms } = await send(request);
		report({ request, response, failure, ms });
		if (!response) throw new ApiFailure(0, null);
		if (response.status >= 400) throw new ApiFailure(response.status, response.body);
		return response;
	}

	return {
		report,
		currentServer,
		useServer,
		exchange,
		/** Where a service answers right now, for links such as an event stream. */
		baseUrl(service?: string): string | null {
			const server = currentServer();
			return server.kind === 'local' ? (server.urls[service ?? mainService] ?? null) : null;
		},
		isSimulated(): boolean {
			return currentServer().kind === 'simulated';
		},
		onExchange(listener: (exchange: Exchange) => void): void {
			listeners.add(listener);
		},
		/** Sends one request, logs it, and returns the body or throws an ApiFailure. */
		async call<T>(
			method: Method,
			path: string,
			options: Omit<ApiRequest, 'method' | 'path'> = {},
		): Promise<T> {
			const response = await exchange({ method, path, ...options });
			return response.body as T;
		},
		/** Sends many requests at once and logs them as one entry. */
		async callTogether(label: string, requests: ApiRequest[]): Promise<(ApiResponse | null)[]> {
			const started = performance.now();
			const results = await Promise.all(requests.map((request) => send(request)));
			const statuses: Record<number, number> = {};
			for (const { response } of results) {
				const status = response?.status ?? 0;
				statuses[status] = (statuses[status] ?? 0) + 1;
			}
			const sample = results.find((r) => r.response && r.response.status >= 400) ?? results[0];
			report({
				request: requests[0] ?? { method: 'POST', path: '' },
				response: sample?.response ?? null,
				failure: sample?.failure ?? null,
				ms: Math.round(performance.now() - started),
				group: { label, count: requests.length, statuses },
			});
			return results.map((r) => r.response);
		},
	};
}

/** JSON when the body is JSON, the raw text otherwise, null when empty. */
function parse(raw: string): unknown {
	if (!raw) return null;
	try {
		return JSON.parse(raw) as unknown;
	} catch {
		return raw;
	}
}

/** A random id in the format the Java side uses (UUID v4). */
export function uuid(): string {
	return crypto.randomUUID();
}

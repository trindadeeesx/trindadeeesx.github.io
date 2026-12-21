// Renders each exchange reported by the API client into the HTTP log (HttpLog in ConsoleShell).
import type { Client, Exchange } from './client';
import { $, el } from './dom';

const MAX_ENTRIES = 60;

/** Ids cut to their first block in the list; the full path is inside the entry. */
function short(path: string): string {
	return path.replace(
		/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g,
		(id) => `${id.slice(0, 8)}…`,
	);
}

function json(value: unknown): string {
	return typeof value === 'string' ? value : JSON.stringify(value, null, 2);
}

/** Tokens are shortened so the log stays readable: the real header carries the whole JWT. */
function cut(token: string): string {
	return `${token.slice(0, 18)}…`;
}

function hideSecrets(value: unknown): unknown {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return value;
	const shown: Record<string, unknown> = { ...(value as Record<string, unknown>) };
	if ('password' in shown) shown.password = '••••••••';
	if (typeof shown.token === 'string') shown.token = cut(shown.token);
	return shown;
}

function statusText(exchange: Exchange): string {
	if (exchange.event) return `event: ${exchange.event.name}`;
	if (exchange.group) {
		return Object.entries(exchange.group.statuses)
			.map(([status, count]) => `${String(count)} × ${status === '0' ? 'sem resposta' : status}`)
			.join(', ');
	}
	if (!exchange.response) return 'sem resposta';
	const body = exchange.response.body as { code?: unknown } | null;
	return typeof body?.code === 'string'
		? `${String(exchange.response.status)} ${body.code}`
		: String(exchange.response.status);
}

function headerLines(headers: Record<string, string>): string {
	return Object.entries(headers)
		.map(([name, value]) => `${name}: ${value}`)
		.join('\n');
}

function bodies(exchange: Exchange): Node[] {
	const nodes: Node[] = [];
	const { request, response } = exchange;
	if (exchange.event) {
		nodes.push(
			el('p', {}, 'Evento recebido no stream aberto'),
			el('pre', {}, `event: ${exchange.event.name}\ndata: ${json(exchange.event.data)}`),
		);
		return nodes;
	}
	nodes.push(
		el('p', {}, request.service ? `Pedido ao ${request.service}` : 'Pedido'),
		el('pre', {}, `${request.method} ${request.path}`),
	);
	if (exchange.group)
		nodes.push(el('p', {}, `${exchange.group.label}. Abaixo, um dos pedidos e uma das respostas.`));
	const sent = headerLines({
		...(request.token ? { Authorization: `Bearer ${cut(request.token)}` } : {}),
		...(request.body === undefined ? {} : { 'Content-Type': 'application/json' }),
		...request.headers,
	});
	if (sent) nodes.push(el('p', {}, 'Cabeçalhos'), el('pre', {}, sent));
	if (request.body !== undefined)
		nodes.push(el('p', {}, 'Corpo do pedido'), el('pre', {}, json(hideSecrets(request.body))));
	if (exchange.failure) nodes.push(el('p', {}, `Sem resposta: ${exchange.failure}`));
	if (response) {
		const received = headerLines(response.headers);
		if (received) nodes.push(el('p', {}, 'Cabeçalhos da resposta'), el('pre', {}, received));
		nodes.push(
			el('p', {}, `Resposta ${String(response.status)}`),
			el('pre', {}, response.body === null ? '(sem corpo)' : json(hideSecrets(response.body))),
		);
	}
	return nodes;
}

function keyOf(exchange: Exchange): string {
	return `${exchange.request.service ?? ''} ${exchange.request.path} ${statusText(exchange)}`;
}

/** Same read again (a page polling an order): counted on the entry instead of a new line. */
function sameRead(entry: Element | null, exchange: Exchange): entry is HTMLElement {
	return (
		entry instanceof HTMLElement &&
		exchange.request.method === 'GET' &&
		!exchange.group &&
		!exchange.event &&
		entry.dataset.key === keyOf(exchange)
	);
}

export function startLog(client: Client): void {
	const list = $('[data-log-list]');
	const template = $<HTMLTemplateElement>('[data-log-entry]');
	const announce = $('[data-log-announce]');
	const latest = $('[data-log-latest]');

	client.onExchange((exchange) => {
		// With more than one service, the service name goes before the path.
		const where = exchange.request.service ? `${exchange.request.service} ` : '';
		const path = where + (exchange.event ? '/api/v1/events' : exchange.request.path);
		const line = `${exchange.event ? 'SSE' : exchange.request.method} ${short(path.split('?')[0] ?? '')}: ${statusText(exchange)}`;
		announce.textContent = line;
		latest.textContent = line;
		latest.hidden = false;

		const top = list.firstElementChild;
		if (sameRead(top, exchange)) {
			const times = Number(top.dataset.times ?? '1') + 1;
			top.dataset.times = String(times);
			$('[data-path]', top).textContent = `${short(path)} (${String(times)}×)`;
			$('[data-ms]', top).textContent = `${String(exchange.ms)} ms`;
			$('[data-bodies]', top).replaceChildren(...bodies(exchange));
			return;
		}

		const entry = template.content.firstElementChild?.cloneNode(true);
		if (!(entry instanceof HTMLElement)) return;
		entry.dataset.key = keyOf(exchange);
		$('[data-method]', entry).textContent = exchange.event ? 'SSE' : exchange.request.method;
		$('[data-path]', entry).textContent = exchange.group
			? `${String(exchange.group.count)} × ${short(path)}`
			: short(path);
		const status = $('[data-status]', entry);
		status.textContent = statusText(exchange);
		status.dataset.class = exchange.event ? 'e' : String(exchange.response?.status ?? 0).charAt(0);
		$('[data-ms]', entry).textContent = exchange.event ? 'evento' : `${String(exchange.ms)} ms`;
		$('[data-bodies]', entry).append(...bodies(exchange));
		list.prepend(entry);
		while (list.children.length > MAX_ENTRIES) list.lastElementChild?.remove();
	});

	$('[data-log-clear]').addEventListener('click', () => {
		list.replaceChildren();
	});
}

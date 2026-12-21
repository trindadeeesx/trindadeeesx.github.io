// Renders each exchange reported by the API client into the HTTP log.
import { onExchange, type Exchange } from '../lib/api/client';
import { $, el } from './dom';

const list = $('[data-log-list]');
const template = $<HTMLTemplateElement>('[data-log-entry]');
const announce = $('[data-log-announce]');
const MAX_ENTRIES = 60;
const latest = $('[data-log-latest]');

/** Ids cut to their first block in the list; the full path is inside the entry. */
function short(path: string): string {
	return path.replace(
		/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g,
		(id) => `${id.slice(0, 8)}…`,
	);
}

function json(value: unknown): string {
	return JSON.stringify(value, null, 2);
}

/** Shortens tokens so the log stays readable: the real header carries the whole JWT. */
function bearer(token: string): string {
	return `Bearer ${token.slice(0, 18)}…`;
}

function statusText(exchange: Exchange): string {
	if (exchange.group) {
		return Object.entries(exchange.group.statuses)
			.map(([status, count]) => `${String(count)} × ${status === '0' ? 'sem resposta' : status}`)
			.join(', ');
	}
	if (!exchange.response) return 'sem resposta';
	const body = exchange.response.body as { code?: string } | null;
	return body?.code
		? `${String(exchange.response.status)} ${body.code}`
		: String(exchange.response.status);
}

function bodies(exchange: Exchange): Node[] {
	const nodes: Node[] = [];
	const { request, response } = exchange;
	nodes.push(el('p', {}, 'Pedido'), el('pre', {}, `${request.method} ${request.path}`));
	if (exchange.group)
		nodes.push(el('p', {}, `${exchange.group.label}. Abaixo, um dos pedidos e uma das respostas.`));
	const headers = [
		request.token ? `Authorization: ${bearer(request.token)}` : '',
		request.body === undefined ? '' : 'Content-Type: application/json',
	]
		.filter(Boolean)
		.join('\n');
	if (headers) nodes.push(el('p', {}, 'Cabeçalhos'), el('pre', {}, headers));
	if (request.body !== undefined) {
		const shown = { ...(request.body as Record<string, unknown>) };
		if ('password' in shown) shown.password = '••••••••';
		nodes.push(el('p', {}, 'Corpo do pedido'), el('pre', {}, json(shown)));
	}
	if (exchange.failure) nodes.push(el('p', {}, `Sem resposta: ${exchange.failure}`));
	if (response) {
		const location = response.headers.Location;
		if (location) nodes.push(el('p', {}, 'Location'), el('pre', {}, location));
		const body = response.body as { token?: string } | null;
		const shown =
			body && typeof body.token === 'string'
				? { ...body, token: `${body.token.slice(0, 18)}…` }
				: body;
		nodes.push(
			el('p', {}, `Resposta ${String(response.status)}`),
			el('pre', {}, shown === null ? '(sem corpo)' : json(shown)),
		);
	}
	return nodes;
}

onExchange((exchange) => {
	const entry = template.content.firstElementChild?.cloneNode(true);
	if (!(entry instanceof HTMLElement)) return;
	const path = exchange.request.path;
	$('[data-method]', entry).textContent = exchange.request.method;
	$('[data-path]', entry).textContent = exchange.group
		? `${String(exchange.group.count)} × ${short(path)}`
		: short(path);
	const status = $('[data-status]', entry);
	status.textContent = statusText(exchange);
	status.dataset.class = String(exchange.response?.status ?? 0).charAt(0);
	$('[data-ms]', entry).textContent = `${String(exchange.ms)} ms`;
	$('[data-bodies]', entry).append(...bodies(exchange));
	list.prepend(entry);
	while (list.children.length > MAX_ENTRIES) list.lastElementChild?.remove();
	const line = `${exchange.request.method} ${short(path.split('?')[0] ?? '')}: ${statusText(exchange)}`;
	announce.textContent = line;
	latest.textContent = line;
	latest.hidden = false;
});

$('[data-log-clear]').addEventListener('click', () => {
	list.replaceChildren();
});

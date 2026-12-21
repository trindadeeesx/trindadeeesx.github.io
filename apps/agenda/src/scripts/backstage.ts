// "Bastidores da API": every exchange the page makes, newest first, in a side sheet. The corner
// button shows the latest one, so a request is never more than a glance away.
import type { Exchange } from '@trindade/api-console/client';
import { $, el } from '@trindade/api-console/dom';
import { bodies, short, statusText } from '@trindade/api-console/format';
import { api } from '../lib/api/client';

const MAX_ENTRIES = 80;
const sheet = $<HTMLDialogElement>('[data-backstage]');
const list = $('[data-backstage-list]');
const latest = $('[data-backstage-latest]');

function line(exchange: Exchange): string {
	const what = exchange.group
		? `${String(exchange.group.count)} × ${exchange.request.method} ${short(exchange.request.path)}`
		: `${exchange.request.method} ${short(exchange.request.path)}`;
	return `${what} · ${statusText(exchange)}`;
}

function entry(exchange: Exchange): HTMLElement {
	const status = statusText(exchange);
	const path = exchange.group
		? `${String(exchange.group.count)} × ${short(exchange.request.path)}`
		: short(exchange.request.path);
	return el(
		'li',
		{},
		el(
			'details',
			{},
			el(
				'summary',
				{},
				el('span', { class: 'method' }, exchange.request.method),
				el('span', { class: 'path' }, path),
				el('span', { class: 'status', 'data-class': status.charAt(0) }, status),
				el('span', { class: 'ms' }, `${String(exchange.ms)} ms`),
			),
			el('div', { class: 'full' }, ...bodies(exchange)),
		),
	);
}

api.onExchange((exchange) => {
	latest.textContent = line(exchange);
	list.prepend(entry(exchange));
	while (list.children.length > MAX_ENTRIES) list.lastElementChild?.remove();
});

$('[data-backstage-open]').addEventListener('click', () => sheet.showModal());
$('[data-backstage-close]').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (event) => {
	if (event.target === sheet) sheet.close();
});

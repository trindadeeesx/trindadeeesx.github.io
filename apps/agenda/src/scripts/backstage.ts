// "Ver por dentro": every exchange the page makes, newest first, in a side sheet. The corner
// button counts them, so the requests are there for whoever wants them and out of the way.
import type { Exchange } from '@trindade/api-console/client';
import { $, el } from '@trindade/api-console/dom';
import { bodies, short, statusText } from '@trindade/api-console/format';
import { api } from '../lib/api/client';

const MAX_ENTRIES = 80;
const sheet = $<HTMLDialogElement>('[data-backstage]');
const list = $('[data-backstage-list]');
const count = $('[data-backstage-count]');
let made = 0;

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
	made += exchange.group?.count ?? 1;
	count.textContent = String(made);
	list.prepend(entry(exchange));
	while (list.children.length > MAX_ENTRIES) list.lastElementChild?.remove();
});

$('[data-backstage-open]').addEventListener('click', () => sheet.showModal());
$('[data-backstage-close]').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (event) => {
	if (event.target === sheet) sheet.close();
});

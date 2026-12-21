// "Pedidos": GET /orders, newest first.
import { $, el, whenShown } from '@trindade/api-console/dom';
import { call } from '../lib/api/client';
import { ORDERS, type OrderResponse, type Page } from '../lib/api/types';
import { brl, clock, explain, statusLabel } from '../lib/words';

const rows = $('[data-orders-rows]');
const empty = $('[data-orders-empty]');

async function load(): Promise<void> {
	try {
		const page = await call<Page<OrderResponse>>('GET', '/api/v1/orders?page=0&size=20', {
			service: ORDERS,
		});
		empty.hidden = page.content.length > 0;
		empty.textContent = 'Nenhum pedido ainda. Faça um na primeira aba.';
		rows.replaceChildren(
			...page.content.map((order) =>
				el(
					'tr',
					{},
					el('td', {}, clock(order.createdAt)),
					el('td', {}, order.customerEmail),
					el('td', {}, brl(order.amount)),
					el(
						'td',
						{},
						el('span', { 'data-status': order.status }, statusLabel[order.status]),
						...(order.failureReason ? [el('small', {}, order.failureReason)] : []),
					),
				),
			),
		);
	} catch (error) {
		empty.hidden = false;
		empty.textContent = explain(error);
	}
}

whenShown('lista', () => void load());
$('[data-orders-reload]').addEventListener('click', () => void load());

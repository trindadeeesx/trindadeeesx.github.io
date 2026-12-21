// The store front: pick a piece, check out, and hand the new order to the tracking view.
// POST /orders answers 202 at once; the payment happens afterwards, behind the queue.
import { $, say } from '@trindade/api-console/dom';
import { call } from '../lib/api/client';
import { ORDERS, type OrderResponse } from '../lib/api/types';
import { product, type Product } from '../lib/catalog';
import { remember } from '../lib/orders';
import { brl, explain } from '../lib/words';
import { showPiece, showStep } from './steps';
import { track } from './tracking';

const checkout = $('[data-step="checkout"]');
const form = $<HTMLFormElement>('[data-checkout-form]');
const quantity = $<HTMLSelectElement>('#quantidade');
const total = $('[data-total]');
const pay = $<HTMLButtonElement>('[data-pay]');
const answer = $('[data-checkout-answer]');
let chosen: Product | undefined;
let lastBuy: HTMLElement | null = null;

function amount(): number {
	return (chosen?.price ?? 0) * Number(quantity.value);
}

function refreshTotal(): void {
	total.textContent = brl(amount());
	pay.textContent = `Pagar ${brl(amount())}`;
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-buy]')) {
	button.addEventListener('click', () => {
		chosen = product(button.dataset.buy ?? '');
		if (!chosen) return;
		lastBuy = button;
		showPiece(checkout, chosen.id);
		$('[data-checkout-name]').textContent = chosen.name;
		$('[data-checkout-glaze]').textContent = chosen.glazeName;
		$('[data-checkout-description]').textContent = chosen.description;
		quantity.value = '1';
		answer.textContent = '';
		refreshTotal();
		showStep('checkout', $('[data-checkout-name]'));
	});
}

quantity.addEventListener('change', refreshTotal);

$('[data-back-shop]').addEventListener('click', () => {
	showStep('catalog', lastBuy);
});

$('[data-again]').addEventListener('click', () => {
	showStep('catalog', $('[data-buy]'));
});

form.addEventListener('submit', (event) => {
	event.preventDefault();
	if (!chosen) return;
	const item = chosen;
	const email = (form.elements.namedItem('customerEmail') as HTMLInputElement).value.trim();
	const token = (form.elements.namedItem('paymentToken') as RadioNodeList).value;
	const count = Number(quantity.value);
	pay.disabled = true;
	answer.textContent = '';
	void (async () => {
		try {
			const order = await call<OrderResponse>('POST', '/api/v1/orders', {
				service: ORDERS,
				body: { customerEmail: email, amount: amount(), paymentToken: token },
			});
			remember(order.id, { productId: item.id, quantity: count, token });
			track(order);
		} catch (error) {
			say(answer, explain(error));
		} finally {
			pay.disabled = false;
		}
	})();
});

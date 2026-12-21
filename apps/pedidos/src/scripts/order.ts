// "Fazer pedido": POST /orders (202), then the page polls GET /orders/{id} until the payment
// result arrives. In the simulation, the trace of each step lights the conveyor.
import { $, el, say } from '@trindade/api-console/dom';
import { api, call } from '../lib/api/client';
import { onTrace, type Trace } from '../lib/api/mock';
import { ORDERS, PAYMENTS, type OrderResponse, type PaymentResponse } from '../lib/api/types';
import { brl, explain, parseAmount, statusLabel } from '../lib/words';

const form = $<HTMLFormElement>('[data-order-form]');
const status = $('[data-order-status]');
const traceList = $('[data-trace]');
const localNote = $('[data-local-note]');
const countdown = $('[data-countdown]');
const trip = $('[data-trip]');
const stations = new Map(
	[...document.querySelectorAll<HTMLElement>('[data-station]')].map((s) => [
		s.dataset.station ?? '',
		s,
	]),
);
const POLL_MS = 1000;
let current: string | null = null;
let deadLettered = false;
let following = false;
let ticker = 0;

function mark(step: string, state: string): void {
	const station = stations.get(step);
	if (station) station.dataset.state = state;
}

function reset(): void {
	for (const station of stations.values()) station.dataset.state = 'idle';
	for (const delay of document.querySelectorAll('[data-delay]')) delay.removeAttribute('data-used');
	countdown.textContent = '';
	window.clearInterval(ticker);
	traceList.replaceChildren();
	deadLettered = false;
}

function seconds(ms: number): string {
	return `+${(ms / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
}

function wait(ms: number): void {
	const until = Date.now() + ms;
	window.clearInterval(ticker);
	const tick = (): void => {
		const left = Math.max(0, Math.ceil((until - Date.now()) / 1000));
		countdown.textContent = left ? `volta em ${String(left)} s` : '';
		if (!left) window.clearInterval(ticker);
	};
	tick();
	ticker = window.setInterval(tick, 250);
}

onTrace((trace: Trace) => {
	if (trace.orderId !== current) return;
	traceList.append(
		el(
			'li',
			{ 'data-state': trace.state },
			el('span', { class: 'at' }, seconds(trace.at)),
			el('span', {}, trace.text),
		),
	);
	if (trace.step === 'payment' && trace.state === 'active') {
		mark('retry', 'idle');
		countdown.textContent = '';
	}
	if (trace.step === 'retry' && trace.waitMs !== undefined) {
		document.querySelector(`[data-delay="${String(trace.waitMs)}"]`)?.setAttribute('data-used', '');
		mark('payment', 'fail');
		wait(trace.waitMs);
	}
	if (trace.step === 'dlq' && trace.state === 'fail') {
		deadLettered = true;
		mark('payment', 'fail');
	}
	if (trace.step === 'dlq' && trace.state === 'active') deadLettered = false;
	if (trace.step === 'done') mark('result', 'ok');
	mark(trace.step, trace.state);
});

function pause(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

async function showPayment(order: OrderResponse): Promise<void> {
	try {
		const payment = await call<PaymentResponse>('GET', `/api/v1/payments/by-order/${order.id}`, {
			service: PAYMENTS,
		});
		say(
			status,
			payment.status === 'APPROVED'
				? `${statusLabel[order.status]}: pagamento aprovado, referência ${payment.gatewayReference ?? ''}.`
				: `${statusLabel[order.status]}: ${payment.declineReason ?? order.failureReason ?? ''}.`,
			payment.status === 'APPROVED' ? 'ok' : 'error',
		);
	} catch (error) {
		say(status, explain(error));
	}
}

/** Polls the current order until it leaves PENDING_PAYMENT, or its message is dead-lettered. */
export async function follow(): Promise<void> {
	const id = current;
	if (!id || following) return;
	following = true;
	const started = Date.now();
	try {
		while (current === id) {
			await pause(POLL_MS);
			const order = await call<OrderResponse>('GET', `/api/v1/orders/${id}`, { service: ORDERS });
			if (current !== id) return;
			if (order.status !== 'PENDING_PAYMENT') {
				if (!api.isSimulated()) {
					mark('done', order.status === 'PAID' ? 'ok' : 'fail');
				}
				await showPayment(order);
				return;
			}
			if (deadLettered) {
				say(
					status,
					'Aguardando pagamento: a mensagem está na dlq. Veja na aba "Mensagens com erro".',
				);
				return;
			}
			if (Date.now() - started > 45_000) {
				say(status, 'Ainda aguardando pagamento depois de 45 s. Veja a aba "Mensagens com erro".');
				return;
			}
		}
	} catch (error) {
		say(status, explain(error));
	} finally {
		following = false;
	}
}

form.addEventListener('submit', (event) => {
	event.preventDefault();
	const field = (name: string): string => (form.elements.namedItem(name) as HTMLInputElement).value;
	const token = (form.elements.namedItem('paymentToken') as RadioNodeList).value;
	void (async () => {
		reset();
		localNote.hidden = api.isSimulated();
		say(status, 'Enviando...', 'ok');
		const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		trip.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
		try {
			const order = await call<OrderResponse>('POST', '/api/v1/orders', {
				service: ORDERS,
				body: {
					customerEmail: field('customerEmail'),
					amount: parseAmount(field('amount')),
					paymentToken: token,
				},
			});
			current = order.id;
			if (!api.isSimulated()) mark('order', 'ok');
			say(
				status,
				`202 Accepted: pedido de ${brl(order.amount)} salvo como ${statusLabel[order.status].toLowerCase()}. A página pergunta o status a cada segundo.`,
				'ok',
			);
			await follow();
		} catch (error) {
			say(status, explain(error));
		}
	})();
});

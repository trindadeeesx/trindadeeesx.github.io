// "Acompanhe seu pedido". The page asks GET /orders/{id} every 1.5 s until the payment result
// arrives, like a real shop would. The simulation also reports each step behind the queue (the
// tries, the waits, the dead-letter queue), which the real stack shows in its traces; here those
// steps fill in the timeline as they happen.
import { $, el } from '@trindade/api-console/dom';
import { call } from '../lib/api/client';
import { onTrace, type Trace } from '../lib/api/mock';
import { ORDERS, PAYMENTS, type OrderResponse, type PaymentResponse } from '../lib/api/types';
import { details, itemLine } from '../lib/orders';
import { brl, cardName, clock, explain, orderNumber } from '../lib/words';
import { showPiece, showStep } from './steps';

type Step = 'received' | 'payment' | 'confirmed';
type State = 'idle' | 'active' | 'wait' | 'ok' | 'fail' | 'stuck';

const view = $('[data-step="tracking"]');
const title = $('[data-track-title]');
const lead = $('[data-track-lead]');
const history = $('[data-track-history]');
const stuckBox = $('[data-track-stuck]');
const POLL_MS = 1500;
const GIVE_UP_MS = 120_000;
let current: string | null = null;
let stuck = false;
let following = false;
let ticker = 0;

function mark(id: Step, state: State, text: string): void {
	const item = $(`[data-track-step="${id}"]`, view);
	item.dataset.state = state;
	$('[data-track-text]', item).textContent = text;
}

function headline(heading: string, text: string): void {
	title.textContent = heading;
	lead.textContent = text;
}

function seconds(ms: number): string {
	return `${(ms / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
}

function note(at: number, text: string): void {
	history.append(el('li', {}, el('span', { class: 'at' }, seconds(at)), el('span', {}, text)));
}

function stopCountdown(): void {
	window.clearInterval(ticker);
}

/** The payment step counting down to the next try. */
function countdown(ms: number): void {
	const until = Date.now() + ms;
	stopCountdown();
	const tick = (): void => {
		const left = Math.max(1, Math.ceil((until - Date.now()) / 1000));
		mark('payment', 'wait', `A operadora não respondeu. Nova tentativa em ${String(left)} s.`);
		if (Date.now() >= until) stopCountdown();
	};
	tick();
	ticker = window.setInterval(tick, 250);
}

function onPayment(trace: Trace): void {
	stopCountdown();
	if (trace.state === 'active') {
		const attempt = trace.attempt ?? 1;
		mark(
			'payment',
			'active',
			attempt === 1
				? 'Falando com a operadora do cartão...'
				: `Tentando de novo (${String(attempt)}ª tentativa)...`,
		);
		note(
			trace.at,
			attempt === 1 ? 'A loja pediu a cobrança à operadora.' : `${String(attempt)}ª tentativa.`,
		);
		return;
	}
	if (trace.state === 'ok') {
		mark('payment', 'ok', 'Aprovado pela operadora.');
		note(trace.at, 'A operadora aprovou o pagamento.');
		return;
	}
	mark(
		'payment',
		'fail',
		'Recusado pelo banco. Cartão recusado não ganha nova tentativa, pra loja não insistir.',
	);
	note(trace.at, 'O banco recusou o pagamento.');
}

onTrace((trace: Trace) => {
	if (trace.orderId !== current || trace.repeat) return;
	switch (trace.step) {
		case 'broker':
			note(trace.at, 'O pedido entrou na fila de pagamento.');
			mark('payment', 'idle', 'Na fila, começa em instantes.');
			break;
		case 'payment':
			onPayment(trace);
			break;
		case 'retry': {
			const wait = trace.waitMs ?? 0;
			note(trace.at, `A operadora não respondeu. Nova tentativa em ${String(wait / 1000)} s.`);
			headline(
				'Pagamento em andamento',
				'A operadora do cartão está demorando. A loja tenta de novo sozinha e espera um pouco mais a cada vez: 1, 5 e 25 segundos.',
			);
			countdown(wait);
			break;
		}
		case 'dlq':
			if (trace.state === 'fail') {
				stuck = true;
				stuckBox.hidden = false;
				mark('payment', 'stuck', 'Parado depois de 4 tentativas: a operadora segue fora do ar.');
				note(trace.at, 'Pagamento parado. O pedido espera a loja mandar cobrar de novo.');
				headline(
					'Pagamento parado',
					'A operadora do cartão continua fora do ar. Seu pedido não se perdeu: ele fica guardado até a loja mandar cobrar de novo.',
				);
			} else {
				stuck = false;
				stuckBox.hidden = true;
				note(trace.at, 'A loja mandou cobrar de novo.');
				headline('Pagamento em andamento', 'A loja mandou cobrar o cartão de novo.');
				void follow();
			}
			break;
		case 'result':
			note(trace.at, 'O pagamento foi registrado e o pedido, avisado.');
			break;
		case 'done':
			if (trace.state === 'ok') {
				mark('confirmed', 'ok', 'Pago. Agora a peça vai pra embalagem.');
				note(trace.at, 'Pedido confirmado.');
			} else {
				mark('confirmed', 'fail', 'Pedido cancelado, sem cobrança.');
				note(trace.at, 'Pedido cancelado.');
			}
			break;
		default:
			break;
	}
});

function pause(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

async function finish(order: OrderResponse): Promise<void> {
	if (order.status === 'PAYMENT_FAILED') {
		headline(
			'Pagamento recusado',
			'O banco recusou o cartão e o pedido foi cancelado sem cobrança. Pra comprar, volte à loja e tente outro cartão.',
		);
		return;
	}
	const payment = await call<PaymentResponse>('GET', `/api/v1/payments/by-order/${order.id}`, {
		service: PAYMENTS,
	});
	headline(
		'Pedido confirmado',
		`Pagamento de ${brl(payment.amount)} aprovado, autorização ${payment.gatewayReference ?? ''}. Numa loja de verdade, a confirmação chegaria no seu e-mail.`,
	);
}

/** Asks for the order until it leaves "aguardando pagamento", or its payment gets stuck. */
async function follow(): Promise<void> {
	const id = current;
	if (!id || following) return;
	following = true;
	const started = Date.now();
	try {
		while (current === id && !stuck && Date.now() - started < GIVE_UP_MS) {
			await pause(POLL_MS);
			if (current !== id || stuck) return;
			const order = await call<OrderResponse>('GET', `/api/v1/orders/${id}`, { service: ORDERS });
			if (current !== id) return;
			if (order.status !== 'PENDING_PAYMENT') {
				await finish(order);
				return;
			}
		}
	} catch (error) {
		headline('Não deu pra acompanhar o pedido', explain(error));
	} finally {
		following = false;
	}
}

/** Opens the tracking of a new order and starts following it. */
export function track(order: OrderResponse): void {
	current = order.id;
	stuck = false;
	stopCountdown();
	history.replaceChildren();
	stuckBox.hidden = true;
	note(0, 'A loja recebeu o pedido.');
	mark(
		'received',
		'ok',
		`Recebido às ${clock(order.createdAt)}. Pode até fechar a página: o pagamento continua sozinho.`,
	);
	mark('payment', 'idle', 'Entrando na fila de pagamento.');
	mark('confirmed', 'idle', '');
	$('[data-track-number]').textContent = `Pedido nº ${orderNumber(order.id)}`;
	headline(
		'Pedido recebido',
		'O pedido foi salvo na hora. O pagamento acontece logo depois, por trás, e esta página mostra cada passo.',
	);
	const placed = details(order.id);
	if (placed) showPiece(view, placed.productId);
	$('[data-summary-item]').textContent = itemLine(order.id);
	$('[data-summary-total]').textContent = brl(order.amount);
	$('[data-summary-card]').textContent = cardName(placed?.token ?? '');
	$('[data-summary-email]').textContent = order.customerEmail;
	showStep('tracking', title);
	void follow();
}

$('[data-to-panel]').addEventListener('click', () => {
	const tab = $('#tab-painel');
	tab.click();
	tab.focus();
});

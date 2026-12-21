// "Painel da loja": the card operator's state (the simulation's outage switch), the payments in
// the dead-letter queue of payment-service with the replay button, and GET /orders.
import { $, el, isShown, say, whenShown } from '@trindade/api-console/dom';
import { call } from '../lib/api/client';
import { isOutage, onTrace, setOutage } from '../lib/api/mock';
import {
	ORDERS,
	PAYMENTS,
	type OrderResponse,
	type Page,
	type QueueDeadLetters,
	type ReplayResult,
} from '../lib/api/types';
import { itemLine } from '../lib/orders';
import { brl, clock, explain, orderNumber, statusLabel } from '../lib/words';

const PAYMENT_QUEUE = 'payment.order-placed';
const gateway = $('[data-gateway]');
const toggle = $<HTMLButtonElement>('[data-gateway-toggle]');
const stuckList = $('[data-stuck-list]');
const stuckEmpty = $('[data-stuck-empty]');
const retry = $<HTMLButtonElement>('[data-stuck-retry]');
const answer = $('[data-stuck-answer]');
const ordersList = $('[data-orders-list]');
const ordersEmpty = $('[data-orders-empty]');
let stuckCount = 0;
let drawing = 0;
let soon = 0;

function drawGateway(): void {
	const down = isOutage();
	gateway.toggleAttribute('data-up', !down);
	$('[data-gateway-state]').textContent = down ? 'Fora do ar' : 'Funcionando';
	$('[data-gateway-text]').textContent = down
		? 'Quem paga com o cartão "Operadora fora do ar" não consegue ser cobrado enquanto ela não voltar.'
		: 'Os pagamentos voltam a passar. Se tiver pagamento parado, mande cobrar de novo.';
	toggle.textContent = down ? 'Simular a volta da operadora' : 'Derrubar a operadora de novo';
}

function stuckItem(letter: QueueDeadLetters['messages'][number]): {
	id: string;
	item: HTMLElement;
} {
	const body = JSON.parse(letter.body) as { orderId: string; amountCents: number };
	const what = itemLine(body.orderId) || 'Pedido';
	return {
		id: body.orderId,
		item: el(
			'li',
			{},
			el('strong', {}, `Pedido nº ${orderNumber(body.orderId)}`),
			el('span', {}, brl(body.amountCents / 100)),
			el(
				'small',
				{},
				`${what}: parou às ${clock(letter.failedAt)}, depois de ${String(letter.attempts)} tentativas.`,
			),
		),
	};
}

function orderItem(order: OrderResponse, stuckIds: Set<string>): HTMLElement {
	const status =
		order.status === 'PENDING_PAYMENT' && stuckIds.has(order.id) ? 'STUCK' : order.status;
	return el(
		'li',
		{},
		el('span', { class: 'when' }, clock(order.createdAt)),
		el(
			'span',
			{ class: 'what' },
			el('strong', {}, itemLine(order.id) || 'Pedido'),
			el('br'),
			el('small', {}, `nº ${orderNumber(order.id)}`),
		),
		el('span', { class: 'who' }, order.customerEmail),
		el('span', { class: 'total' }, brl(order.amount)),
		el('span', { class: 'chip', 'data-status': status }, statusLabel[status]),
	);
}

async function load(): Promise<void> {
	const turn = ++drawing;
	drawGateway();
	try {
		const [queues, page] = await Promise.all([
			call<QueueDeadLetters[]>('GET', '/api/v1/dead-letters', { service: PAYMENTS }),
			call<Page<OrderResponse>>('GET', '/api/v1/orders?page=0&size=20', { service: ORDERS }),
		]);
		if (turn !== drawing) return;
		const stuck = queues.flatMap((queue) => queue.messages).map(stuckItem);
		const stuckIds = new Set(stuck.map((entry) => entry.id));
		stuckCount = stuck.length;
		stuckList.replaceChildren(...stuck.map((entry) => entry.item));
		stuckEmpty.hidden = stuckCount > 0;
		retry.disabled = stuckCount === 0;
		retry.textContent =
			stuckCount > 1 ? `Cobrar de novo os ${String(stuckCount)} pagamentos` : 'Cobrar de novo';
		ordersList.replaceChildren(...page.content.map((order) => orderItem(order, stuckIds)));
		ordersEmpty.hidden = page.content.length > 0;
	} catch (error) {
		say(answer, explain(error));
	}
}

/** Redraws shortly after a payment settles or gets stuck, while the panel is on screen. */
function later(): void {
	window.clearTimeout(soon);
	soon = window.setTimeout(() => void load(), 300);
}

toggle.addEventListener('click', () => {
	setOutage(!isOutage());
	drawGateway();
	let text = 'A operadora caiu de novo.';
	if (!isOutage())
		text = stuckCount
			? 'A operadora voltou. Agora mande cobrar de novo os pagamentos parados.'
			: 'A operadora voltou.';
	say(answer, text, 'ok');
});

retry.addEventListener('click', () => {
	retry.disabled = true;
	void (async () => {
		try {
			const result = await call<ReplayResult>(
				'POST',
				`/api/v1/dead-letters/${PAYMENT_QUEUE}/replay`,
				{ service: PAYMENTS },
			);
			const one = result.replayed === 1;
			const moved = one ? '1 pagamento voltou' : `${String(result.replayed)} pagamentos voltaram`;
			say(
				answer,
				isOutage()
					? `${moved} pra fila. A operadora ainda está fora do ar, então ${one ? 'ele vai' : 'eles vão'} tentar de novo e voltar pra cá em uns 30 segundos.`
					: `${moved} pra fila e ${one ? 'deve' : 'devem'} passar em instantes.`,
				'ok',
			);
		} catch (error) {
			say(answer, explain(error));
		}
		await load();
	})();
});

onTrace((trace) => {
	if (!isShown('painel')) return;
	if (trace.step === 'done' || (trace.step === 'dlq' && trace.state === 'fail')) later();
});

whenShown('painel', () => void load());
$('[data-orders-reload]').addEventListener('click', () => void load());
drawGateway();

// order-pipeline simulated in the browser: both services, the broker and the fake gateway.
// The HTTP side answers like the Java controllers (202 + Location, Problem Details with a code).
// Behind it, timers play the outbox relay, the RabbitMQ queues and the consumers, with the
// project's real retry delays (1 s, 5 s, 25 s) and its dead-letter queue. Every step is reported
// through onTrace so the page can draw the message moving; the real stack shows this in Jaeger.
import type { ApiRequest } from '@trindade/api-console/client';
import { json, parts, SimError, simulation } from '@trindade/api-console/sim';
import {
	ORDERS,
	type DeadLetter,
	type OrderResponse,
	type OrderStatus,
	type PaymentResponse,
} from './types';

export type Step = 'order' | 'broker' | 'payment' | 'retry' | 'dlq' | 'result' | 'done';

export interface Trace {
	orderId: string;
	step: Step;
	state: 'active' | 'ok' | 'fail' | 'wait';
	text: string;
	/** Milliseconds since the order was placed. */
	at: number;
	/** For a retry: how long the message waits in its delay queue. */
	waitMs?: number;
	/** For a payment attempt: which try this is, from 1. */
	attempt?: number;
	/** A repeated message or result, recognised and ignored. */
	repeat?: boolean;
}

type Extra = Pick<Trace, 'waitMs' | 'attempt' | 'repeat'>;

interface Order {
	id: string;
	customerEmail: string;
	cents: number;
	token: string;
	status: OrderStatus;
	paymentId: string | null;
	failureReason: string | null;
	createdAt: string;
	updatedAt: string;
	placedAt: number;
}

interface Payment {
	id: string;
	orderId: string;
	cents: number;
	status: 'APPROVED' | 'DECLINED';
	gatewayReference: string | null;
	declineReason: string | null;
	createdAt: string;
}

interface Message {
	messageId: string;
	orderId: string;
}

const RETRY_DELAYS = [1000, 5000, 25000];
const PAYMENT_QUEUE = 'payment.order-placed';
const RESULTS_QUEUE = 'order.payment-results';
const orders = new Map<string, Order>();
const payments = new Map<string, Payment>();
const approvedByKey = new Map<string, string>();
const callsByKey = new Map<string, number>();
const processed = new Set<string>();
const deadLetters: Record<string, (DeadLetter & { orderId: string })[]> = {
	[PAYMENT_QUEUE]: [],
	[RESULTS_QUEUE]: [],
};
let outage = true;
const listeners = new Set<(trace: Trace) => void>();

export function onTrace(listener: (trace: Trace) => void): void {
	listeners.add(listener);
}

/** tok_down fails while this is on. In the Java code only the tests switch it (endOutage). */
export function setOutage(on: boolean): void {
	outage = on;
}

export function isOutage(): boolean {
	return outage;
}

function trace(
	order: Order,
	step: Step,
	state: Trace['state'],
	text: string,
	extra: Extra = {},
): void {
	const entry: Trace = {
		orderId: order.id,
		step,
		state,
		text,
		at: performance.now() - order.placedAt,
		...extra,
	};
	for (const listener of listeners) listener(entry);
}

const later = (ms: number, work: () => void): void => {
	setTimeout(work, ms);
};

class TransientFailure extends Error {}
class CardDeclined extends Error {}

/** FakePaymentGateway.charge: test tokens decide the outcome; approved keys are remembered. */
function charge(key: string, token: string): string {
	const previous = approvedByKey.get(key);
	if (previous) return previous;
	const call = (callsByKey.get(key) ?? 0) + 1;
	callsByKey.set(key, call);
	if (token === 'tok_declined') throw new CardDeclined('Card declined by the issuer');
	if (token === 'tok_flaky' && call <= 2)
		throw new TransientFailure(`Gateway timeout (call ${String(call)})`);
	if (token === 'tok_down' && outage) throw new TransientFailure('Gateway unavailable');
	if (!['tok_visa', 'tok_flaky', 'tok_down'].includes(token))
		throw new CardDeclined('Unknown payment token');
	const reference = `ch_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
	approvedByKey.set(key, reference);
	return reference;
}

/** order-service consuming payment.completed / payment.failed. A result counts once. */
function applyResult(order: Order, payment: Payment): void {
	trace(
		order,
		'result',
		'active',
		`payment-service publicou ${payment.status === 'APPROVED' ? 'payment.completed' : 'payment.failed'} pela outbox dele.`,
	);
	later(250, () => {
		if (order.status !== 'PENDING_PAYMENT') {
			trace(
				order,
				'done',
				'ok',
				'Resultado repetido ou atrasado: registrado como processado e ignorado.',
				{ repeat: true },
			);
			return;
		}
		order.updatedAt = new Date().toISOString();
		if (payment.status === 'APPROVED') {
			order.status = 'PAID';
			order.paymentId = payment.id;
			trace(order, 'done', 'ok', 'order-service marcou o pedido como PAID.');
		} else {
			order.status = 'PAYMENT_FAILED';
			order.failureReason = payment.declineReason;
			trace(
				order,
				'done',
				'fail',
				`order-service marcou o pedido como PAYMENT_FAILED: ${payment.declineReason ?? ''}`,
			);
		}
	});
}

/** payment-service consuming order.placed: dedup, charge, then retry, dead-letter or publish. */
function consume(message: Message, attempt: number): void {
	const order = orders.get(message.orderId);
	if (!order) return;
	trace(
		order,
		'payment',
		'active',
		`payment-service recebeu order.placed (tentativa ${String(attempt)}) e chamou o gateway.`,
		{ attempt },
	);
	later(300, () => {
		if (processed.has(message.messageId)) {
			trace(
				order,
				'payment',
				'ok',
				'Mensagem repetida: o marcador de deduplicação já existe, nada é cobrado de novo.',
				{ repeat: true },
			);
			return;
		}
		try {
			const reference = charge(order.id, order.token);
			processed.add(message.messageId);
			const payment = record(order, 'APPROVED', reference, null);
			trace(
				order,
				'payment',
				'ok',
				`Gateway aprovou (${reference}). Pagamento e evento gravados na mesma transação.`,
			);
			applyResult(order, payment);
		} catch (error) {
			const reason = error instanceof Error ? error.message : String(error);
			if (error instanceof CardDeclined) {
				processed.add(message.messageId);
				const payment = record(order, 'DECLINED', null, reason);
				trace(order, 'payment', 'fail', `Gateway recusou: ${reason}. Recusa não tem retentativa.`);
				applyResult(order, payment);
				return;
			}
			const wait = RETRY_DELAYS[attempt - 1];
			if (wait !== undefined) {
				trace(
					order,
					'retry',
					'wait',
					`${reason}. A mensagem espera ${String(wait / 1000)} s na fila ${PAYMENT_QUEUE}.retry.${String(wait)}ms e volta.`,
					{ waitMs: wait, attempt },
				);
				later(wait, () => {
					consume(message, attempt + 1);
				});
				return;
			}
			deadLetters[PAYMENT_QUEUE]?.push({
				orderId: order.id,
				messageId: message.messageId,
				type: 'order.placed',
				attempts: attempt,
				error: reason,
				errorType: 'TransientFailure',
				failedAt: new Date().toISOString(),
				body: JSON.stringify({
					orderId: order.id,
					amountCents: order.cents,
					paymentToken: order.token,
				}),
			});
			trace(
				order,
				'dlq',
				'fail',
				`${reason} na ${String(attempt)}ª tentativa. A mensagem foi pra ${PAYMENT_QUEUE}.dlq.`,
				{ attempt },
			);
		}
	});
}

function record(
	order: Order,
	status: Payment['status'],
	gatewayReference: string | null,
	declineReason: string | null,
): Payment {
	const payment: Payment = {
		id: crypto.randomUUID(),
		orderId: order.id,
		cents: order.cents,
		status,
		gatewayReference,
		declineReason,
		createdAt: new Date().toISOString(),
	};
	payments.set(order.id, payment);
	return payment;
}

function orderResponse(o: Order): OrderResponse {
	return {
		id: o.id,
		customerEmail: o.customerEmail,
		amount: o.cents / 100,
		status: o.status,
		paymentId: o.paymentId,
		failureReason: o.failureReason,
		createdAt: o.createdAt,
		updatedAt: o.updatedAt,
	};
}

function paymentResponse(p: Payment): PaymentResponse {
	return {
		id: p.id,
		orderId: p.orderId,
		amount: p.cents / 100,
		status: p.status,
		gatewayReference: p.gatewayReference,
		declineReason: p.declineReason,
		createdAt: p.createdAt,
	};
}

function invalid(): never {
	throw new SimError(400, null, 'Invalid request content.');
}

function place(body: Record<string, unknown>) {
	const { customerEmail, amount, paymentToken } = body;
	if (
		typeof customerEmail !== 'string' ||
		!/^[^@\s]+@[^@\s]+$/.test(customerEmail) ||
		customerEmail.length > 160
	)
		invalid();
	if (
		typeof amount !== 'number' ||
		amount < 0.01 ||
		Math.abs(Math.round(amount * 100) - amount * 100) > 1e-6
	)
		invalid();
	if (typeof paymentToken !== 'string' || !paymentToken.trim() || paymentToken.length > 40)
		invalid();
	const now = new Date().toISOString();
	const order: Order = {
		id: crypto.randomUUID(),
		customerEmail,
		cents: Math.round(amount * 100),
		token: paymentToken,
		status: 'PENDING_PAYMENT',
		paymentId: null,
		failureReason: null,
		createdAt: now,
		updatedAt: now,
		placedAt: performance.now(),
	};
	orders.set(order.id, order);
	later(0, () => {
		trace(
			order,
			'order',
			'ok',
			'order-service gravou o pedido e o evento order.placed na outbox, na mesma transação.',
		);
	});
	later(400, () => {
		trace(
			order,
			'broker',
			'ok',
			'O relay publicou order.placed no RabbitMQ e só marcou o evento depois da confirmação do broker.',
		);
		later(200, () => {
			consume({ messageId: crypto.randomUUID(), orderId: order.id }, 1);
		});
	});
	return json(202, orderResponse(order), { Location: `/api/v1/orders/${order.id}` });
}

function list(query: URLSearchParams) {
	const page = Math.max(Number(query.get('page') ?? 0), 0);
	const size = Math.min(Math.max(Number(query.get('size') ?? 20), 1), 100);
	const all = [...orders.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
	return json(200, {
		content: all.slice(page * size, page * size + size).map(orderResponse),
		page,
		size,
		totalElements: all.length,
		totalPages: Math.ceil(all.length / size),
	});
}

/** A dead letter as the API shows it, without the order id this simulation keeps for replay. */
function publicLetter(letter: DeadLetter & { orderId: string }): DeadLetter {
	const { messageId, type, attempts, error, errorType, failedAt, body } = letter;
	return { messageId, type, attempts, error, errorType, failedAt, body };
}

function listDeadLetters(queue: string) {
	const messages = deadLetters[queue] ?? [];
	return json(200, [
		{
			queue,
			deadLetterQueue: `${queue}.dlq`,
			count: messages.length,
			messages: messages.slice(0, 20).map(publicLetter),
		},
	]);
}

function replay(serviceQueue: string, queue: string, max: number) {
	if (queue !== serviceQueue)
		throw new SimError(404, 'QUEUE_NOT_FOUND', `No consumer queue named ${queue}`);
	const messages = deadLetters[queue] ?? [];
	const moved = messages.splice(0, Math.min(Math.max(max, 1), 1000));
	for (const letter of moved) {
		const order = orders.get(letter.orderId);
		if (order)
			trace(
				order,
				'dlq',
				'active',
				'Mensagem reenviada da dlq pra fila principal, com a contagem de tentativas zerada.',
			);
		later(200, () => {
			consume({ messageId: letter.messageId, orderId: letter.orderId }, 1);
		});
	}
	return json(200, { queue, replayed: moved.length });
}

function route(request: ApiRequest) {
	const { path, query } = parts(request);
	const segments = path.split('/').slice(3);
	const [resource, id, action] = segments;
	const isOrders = (request.service ?? ORDERS) === ORDERS;
	const ownQueue = isOrders ? RESULTS_QUEUE : PAYMENT_QUEUE;
	if (resource === 'dead-letters') {
		if (request.method === 'GET' && !id) return listDeadLetters(ownQueue);
		if (request.method === 'POST' && id && action === 'replay')
			return replay(ownQueue, id, Number(query.get('max') ?? 100));
	}
	if (isOrders && resource === 'orders') {
		if (request.method === 'POST' && !id)
			return place((request.body ?? {}) as Record<string, unknown>);
		if (request.method === 'GET' && !id) return list(query);
		if (request.method === 'GET' && id) {
			const order = orders.get(id);
			if (!order) throw new SimError(404, 'ORDER_NOT_FOUND', `No order ${id}`);
			return json(200, orderResponse(order));
		}
	}
	if (
		!isOrders &&
		resource === 'payments' &&
		id === 'by-order' &&
		action &&
		request.method === 'GET'
	) {
		const payment = payments.get(action);
		if (!payment) throw new SimError(404, 'PAYMENT_NOT_FOUND', `No payment for order ${action}`);
		return json(200, paymentResponse(payment));
	}
	throw new SimError(404, null, `No static resource ${path.slice(1)}.`);
}

export const simulate = simulation(route);

// The parts of the order-pipeline contract (the OpenAPI documents of order-service and
// payment-service) that this front-end uses. Field names and enum values are exactly the API's.

export type OrderStatus = 'PENDING_PAYMENT' | 'PAID' | 'PAYMENT_FAILED';

export interface OrderResponse {
	id: string;
	customerEmail: string;
	amount: number;
	status: OrderStatus;
	paymentId: string | null;
	failureReason: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface PaymentResponse {
	id: string;
	orderId: string;
	amount: number;
	status: 'APPROVED' | 'DECLINED';
	gatewayReference: string | null;
	declineReason: string | null;
	createdAt: string;
}

export interface DeadLetter {
	messageId: string;
	type: string;
	attempts: number;
	error: string;
	errorType: string;
	failedAt: string;
	body: string;
}

export interface QueueDeadLetters {
	queue: string;
	deadLetterQueue: string;
	count: number;
	messages: DeadLetter[];
}

export interface ReplayResult {
	queue: string;
	replayed: number;
}

export interface Page<T> {
	content: T[];
	page: number;
	size: number;
	totalElements: number;
	totalPages: number;
}

/** The fake gateway's test tokens (FakePaymentGateway). */
export type PaymentToken = 'tok_visa' | 'tok_declined' | 'tok_flaky' | 'tok_down';

/** The two services, by the name the client and the server dialog use. */
export const ORDERS = 'order-service';
export const PAYMENTS = 'payment-service';

// What the shopper and the team read: plain Portuguese for every answer of the API.
import { ApiFailure } from './api/client';
import type { OrderStatus, PaymentToken } from './api/types';

export function explain(error: unknown): string {
	if (!(error instanceof ApiFailure)) return 'Algo deu errado no navegador. Recarregue a página.';
	if (error.status === 0) return 'A simulação falhou. Recarregue a página.';
	if (error.status === 400) return 'Confira o e-mail: ele precisa ter um @ e não pode ter espaços.';
	if (error.code === 'ORDER_NOT_FOUND') return 'Esse pedido não existe mais. Recarregue a página.';
	return 'A loja não conseguiu responder agora. Tente de novo.';
}

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function brl(value: number): string {
	return money.format(value);
}

const time = new Intl.DateTimeFormat('pt-BR', {
	timeZone: 'America/Sao_Paulo',
	hour: '2-digit',
	minute: '2-digit',
	second: '2-digit',
});

export function clock(iso: string | Date): string {
	return time.format(typeof iso === 'string' ? new Date(iso) : iso);
}

/** The order number the shop shows: the first part of the id, upper case. */
export function orderNumber(id: string): string {
	return id.slice(0, 8).toUpperCase();
}

export const statusLabel: Record<OrderStatus | 'STUCK', string> = {
	PENDING_PAYMENT: 'Aguardando pagamento',
	PAID: 'Pago',
	PAYMENT_FAILED: 'Pagamento recusado',
	STUCK: 'Pagamento parado',
};

export const cards: { token: PaymentToken; name: string; detail: string }[] = [
	{ token: 'tok_visa', name: 'Cartão que passa', detail: 'Aprovado de primeira.' },
	{ token: 'tok_declined', name: 'Cartão sem limite', detail: 'O banco recusa a compra.' },
	{
		token: 'tok_flaky',
		name: 'Operadora lenta',
		detail: 'Não responde duas vezes, depois aprova.',
	},
	{
		token: 'tok_down',
		name: 'Operadora fora do ar',
		detail: 'Não volta sozinha. O pedido espera a loja.',
	},
];

export function cardName(token: string): string {
	return cards.find((card) => card.token === token)?.name ?? token;
}

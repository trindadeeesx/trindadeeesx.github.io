// What the visitor reads about each answer, in Portuguese, with the API's own code beside it.
import { ApiFailure } from './api/client';
import type { OrderStatus, PaymentToken } from './api/types';

const explanations: Record<string, string> = {
	ORDER_NOT_FOUND: 'Pedido não encontrado.',
	PAYMENT_NOT_FOUND: 'Ainda não existe pagamento pra esse pedido.',
	QUEUE_NOT_FOUND: 'Esse serviço não consome essa fila.',
};

export function explain(error: unknown): string {
	if (!(error instanceof ApiFailure)) return 'Algo deu errado no navegador. Recarregue a página.';
	if (error.status === 0)
		return 'O servidor não respondeu. Se é a API local, confira se os dois serviços estão no ar e aceitam pedidos desta origem (CORS).';
	const text =
		(error.code && explanations[error.code]) ??
		(error.status === 400
			? 'Algum campo está fora do formato: e-mail válido e valor a partir de R$ 0,01, com até 2 casas.'
			: (error.detail ?? 'O servidor recusou o pedido.'));
	return `${text} (${String(error.status)}${error.code ? ` ${error.code}` : ''})`;
}

const formatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function brl(value: number): string {
	return formatter.format(value);
}

export const statusLabel: Record<OrderStatus, string> = {
	PENDING_PAYMENT: 'Aguardando pagamento',
	PAID: 'Pago',
	PAYMENT_FAILED: 'Pagamento recusado',
};

export const tokens: { token: PaymentToken; name: string; detail: string }[] = [
	{ token: 'tok_visa', name: 'Cartão bom', detail: 'O gateway aprova de primeira.' },
	{ token: 'tok_declined', name: 'Cartão recusado', detail: 'O banco recusa. Sem retentativa.' },
	{ token: 'tok_flaky', name: 'Gateway instável', detail: 'Duas quedas, depois aprova.' },
	{ token: 'tok_down', name: 'Gateway fora do ar', detail: 'Esgota as tentativas e vai pra dlq.' },
];

export function parseAmount(value: string): number {
	const clean = value.replace(/[^\d,.-]/g, '');
	return Number(clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean);
}

const time = new Intl.DateTimeFormat('pt-BR', {
	timeZone: 'America/Sao_Paulo',
	hour: '2-digit',
	minute: '2-digit',
	second: '2-digit',
});

export function clock(iso: string): string {
	return time.format(new Date(iso));
}

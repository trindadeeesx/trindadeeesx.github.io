// What the visitor reads about each answer, in Portuguese, with the API's own code beside it.
import { ApiFailure } from './api/client';
import type { AccountType } from './api/types';

const explanations: Record<string, string> = {
	INSUFFICIENT_FUNDS: 'Saldo insuficiente. A API recusa antes de mexer em qualquer conta.',
	MERCHANT_CANNOT_SEND: 'Conta de lojista só recebe. Mandar dinheiro a partir dela é recusado.',
	SAME_ACCOUNT: 'Quem paga e quem recebe precisam ser contas diferentes.',
	IDEMPOTENCY_KEY_REUSED:
		'Essa chave já foi usada num pedido diferente. A API não repete o antigo nem aceita o novo.',
	INVALID_IDEMPOTENCY_KEY: 'A chave de idempotência precisa ter de 1 a 100 caracteres.',
	DOCUMENT_IN_USE: 'Já existe uma conta com esse CPF ou CNPJ.',
	EMAIL_IN_USE: 'Já existe uma conta com esse e-mail.',
	ACCOUNT_NOT_FOUND: 'Conta não encontrada.',
	TRANSFER_NOT_FOUND: 'Transferência não encontrada.',
	INVALID_ACCOUNT_TYPE: 'Contas de sistema não podem ser abertas pela API.',
};

export function explain(error: unknown): string {
	if (!(error instanceof ApiFailure)) return 'Algo deu errado no navegador. Recarregue a página.';
	if (error.status === 0)
		return 'O servidor não respondeu. Se é a API local, confira se ela está no ar e aceita pedidos desta origem (CORS).';
	const text =
		(error.code && explanations[error.code]) ??
		(error.status === 400
			? 'Algum campo está fora do formato que a API aceita: CPF com 11 dígitos ou CNPJ com 14, e-mail válido, valor a partir de R$ 0,01 com até 2 casas.'
			: (error.detail ?? 'O servidor recusou o pedido.'));
	return `${text} (${String(error.status)}${error.code ? ` ${error.code}` : ''})`;
}

const formatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function brl(value: number): string {
	return formatter.format(value);
}

export const typeLabel: Record<AccountType, string> = {
	PERSONAL: 'Pessoa física',
	MERCHANT: 'Lojista',
	SYSTEM: 'Sistema',
};

/** "R$ 25,50" or "25.5" typed by the visitor, as the number the API expects. */
export function parseAmount(value: string): number {
	const clean = value.replace(/[^\d,.-]/g, '');
	const normalized = clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean;
	return Number(normalized);
}

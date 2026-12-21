// What the visitor reads about each answer, in Portuguese and in the bank's words. The codes
// themselves stay out of the screen; "Ver por dentro" shows them.
import { ApiFailure } from './api/client';

const explanations: Record<string, string> = {
	INSUFFICIENT_FUNDS: 'Saldo insuficiente pra essa transferência.',
	MERCHANT_CANNOT_SEND: 'Conta de lojista só recebe pagamentos.',
	SAME_ACCOUNT: 'Escolha outra conta pra receber.',
	IDEMPOTENCY_KEY_REUSED: 'Esse pedido já foi usado pra outra transferência. Comece uma nova.',
	ACCOUNT_NOT_FOUND: 'Conta não encontrada.',
};

export function explain(error: unknown): string {
	if (!(error instanceof ApiFailure)) return 'Algo deu errado no navegador. Recarregue a página.';
	if (error.status === 0) return 'A simulação falhou. Recarregue a página.';
	if (error.code && explanations[error.code]) return explanations[error.code] ?? '';
	if (error.status === 400) return 'Confira o valor: a partir de R$ 0,01, com até duas casas.';
	return 'Não deu certo. Tente de novo.';
}

const formatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function brl(value: number): string {
	return formatter.format(value);
}

/** "R$ 25,50", "25,5" or "25.5" typed by the visitor, as the number the API expects. */
export function parseAmount(value: string): number {
	const clean = value.replace(/[^\d,.-]/g, '');
	const normalized = clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean;
	return Number(normalized);
}

export function firstName(name: string): string {
	return name.split(' ')[0] ?? name;
}

const when = new Intl.DateTimeFormat('pt-BR', {
	timeZone: 'America/Sao_Paulo',
	day: '2-digit',
	month: '2-digit',
	year: 'numeric',
	hour: '2-digit',
	minute: '2-digit',
	second: '2-digit',
});

export function dateTime(iso: string): string {
	return when.format(new Date(iso)).replace(',', ' às');
}

const clock = new Intl.DateTimeFormat('pt-BR', {
	timeZone: 'America/Sao_Paulo',
	hour: '2-digit',
	minute: '2-digit',
});

export function time(iso: string): string {
	return clock.format(new Date(iso));
}

/** The receipt's authentication: the transfer id in upper case, in groups. */
export function authentication(id: string): string {
	return (
		id
			.replace(/-/g, '')
			.toUpperCase()
			.match(/.{1,8}/g)
			?.join(' ') ?? id
	);
}

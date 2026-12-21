// What the visitor reads about each answer, in Portuguese, with the status code beside it.
import { ApiFailure } from './api/client';
import type { MovementType, Unit } from './api/types';

const explanations: Record<string, string> = {
	'Insufficient stock': 'Estoque insuficiente pra essa saída. Nada foi gravado.',
	'Product not found': 'Produto não encontrado nesta empresa.',
	'SKU already exists for this tenant': 'Já existe um produto com esse SKU nesta empresa.',
	'Slug already in use': 'Esse endereço de empresa já está em uso.',
	'Email already in use': 'Esse e-mail já está cadastrado.',
	'Invalid email or password': 'E-mail ou senha errados.',
	'Validation failed': 'Algum campo está vazio ou fora do formato que a API aceita.',
};

export function explain(error: unknown): string {
	if (!(error instanceof ApiFailure)) return 'Algo deu errado no navegador. Recarregue a página.';
	if (error.status === 0)
		return 'O servidor não respondeu. Se é a API local, confira se ela está no ar e aceita pedidos desta origem (CORS).';
	if (error.status === 401) return 'A API não reconheceu o token. Recarregue a página. (401)';
	const text =
		(error.detail && explanations[error.detail]) ?? error.detail ?? 'O servidor recusou o pedido.';
	return `${text} (${String(error.status)})`;
}

export const unitLabel: Record<Unit, string> = { UN: 'un', KG: 'kg', L: 'L', CX: 'cx' };

export const movementLabel: Record<MovementType, string> = {
	ENTRY: 'Entrada',
	EXIT: 'Saída',
	ADJUSTMENT: 'Ajuste',
};

const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });

export function quantity(value: number, unit?: Unit): string {
	return unit ? `${number.format(value)} ${unitLabel[unit]}` : number.format(value);
}

export function parseNumber(value: string): number {
	const clean = value.replace(/[^\d,.-]/g, '');
	return Number(clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean);
}

const time = new Intl.DateTimeFormat('pt-BR', {
	hour: '2-digit',
	minute: '2-digit',
	second: '2-digit',
});

/** The API sends LocalDateTime (São Paulo time, no offset). */
export function clock(local: string): string {
	return time.format(new Date(local));
}

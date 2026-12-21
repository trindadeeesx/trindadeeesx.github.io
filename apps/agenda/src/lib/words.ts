// What the visitor reads about API results, in Portuguese. Codes stay as the API sends them,
// so the screen and the HTTP log name the same thing.
import { ApiFailure } from './api/client';
import type { BookingStatus } from './api/types';

export const statusLabel: Record<BookingStatus, string> = {
	PENDING: 'Aguardando confirmação',
	CONFIRMED: 'Confirmada',
	COMPLETED: 'Concluída',
	CANCELLED: 'Cancelada',
	NO_SHOW: 'Não compareceu',
};

export const actionLabel: Partial<Record<BookingStatus, string>> = {
	CONFIRMED: 'Confirmar',
	COMPLETED: 'Concluir',
	NO_SHOW: 'Não veio',
	CANCELLED: 'Cancelar',
};

/** Path segment of each move, as in POST /bookings/{id}/confirm. */
export const actionPath: Partial<Record<BookingStatus, string>> = {
	CONFIRMED: 'confirm',
	COMPLETED: 'complete',
	NO_SHOW: 'no-show',
	CANCELLED: 'cancel',
};

const explanations: Record<string, string> = {
	SLOT_TAKEN: 'Alguém reservou esse horário um instante antes. Escolha outro.',
	TOO_LATE_TO_BOOK: 'Reservas precisam de pelo menos 1 hora de antecedência.',
	OUTSIDE_WORKING_HOURS: 'Esse horário está fora do expediente.',
	TOO_LATE_TO_CANCEL: 'Pelo site, dá pra cancelar até 2 horas antes. Depois disso, só a equipe.',
	INVALID_TRANSITION: 'Essa reserva já está num estado que não permite essa mudança.',
	TOO_EARLY: 'Só dá pra marcar como concluída ou como falta depois do horário de início.',
	FORBIDDEN: 'Esse perfil não tem permissão pra isso.',
	BOOKING_NOT_FOUND: 'Reserva não encontrada.',
	INVALID_CREDENTIALS: 'E-mail ou senha não conferem.',
	CONCURRENT_UPDATE: 'Outra pessoa da equipe mexeu nessa reserva agora. Recarregue a agenda.',
};

/** One sentence about a failed call, with the API's code in parentheses. */
export function explain(error: unknown): string {
	if (!(error instanceof ApiFailure)) return 'Algo deu errado no navegador. Recarregue a página.';
	if (error.status === 0)
		return 'O servidor não respondeu. Se estiver usando a API local, veja se ela está rodando.';
	if (error.status === 401) return 'A sessão não vale mais. Entre de novo.';
	const code = error.problem?.code;
	const text =
		(code && explanations[code]) ?? error.problem?.detail ?? 'O servidor recusou o pedido.';
	return code ? `${text} (${String(error.status)} ${code})` : text;
}

const money = new Intl.NumberFormat('pt-BR', {
	style: 'currency',
	currency: 'BRL',
	maximumFractionDigits: 0,
});

export function brl(value: number): string {
	return money.format(value);
}

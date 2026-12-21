// What the visitor reads about API results, in Portuguese and in the salon's words. The codes
// themselves stay out of the screen; "Ver por dentro" shows them.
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
	SLOT_TAKEN: 'Esse horário acabou de ser pego por outra pessoa. Escolha outro.',
	TOO_LATE_TO_BOOK: 'Reservas precisam de pelo menos 1 hora de antecedência.',
	OUTSIDE_WORKING_HOURS: 'Esse horário está fora do expediente.',
	TOO_LATE_TO_CANCEL: 'Pelo site, dá pra cancelar até 2 horas antes. Depois disso, só a equipe.',
	INVALID_TRANSITION: 'Essa reserva já está num estado que não permite essa mudança.',
	TOO_EARLY: 'Só dá pra marcar como concluída ou como falta depois do horário de início.',
	FORBIDDEN: 'Essa parte é só da equipe do salão.',
	BOOKING_NOT_FOUND: 'Reserva não encontrada.',
	INVALID_CREDENTIALS: 'E-mail ou senha não conferem.',
	CONCURRENT_UPDATE: 'Outra pessoa da equipe mexeu nessa reserva agora. Recarregue a agenda.',
};

/** One sentence about a failed call, as the salon would say it. */
export function explain(error: unknown): string {
	if (!(error instanceof ApiFailure)) return 'Algo deu errado no navegador. Recarregue a página.';
	if (error.status === 0) return 'A simulação falhou. Recarregue a página.';
	if (error.status === 401) return 'A sessão não vale mais. Entre de novo.';
	return (
		(error.code && explanations[error.code]) ?? error.detail ?? 'Não deu certo. Tente de novo.'
	);
}

const money = new Intl.NumberFormat('pt-BR', {
	style: 'currency',
	currency: 'BRL',
	maximumFractionDigits: 0,
});

export function brl(value: number): string {
	return money.format(value);
}

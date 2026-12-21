// "Minhas reservas": GET /bookings/mine and the customer's cancel button.
import { call } from '../lib/api/client';
import type { BookingResponse, Page } from '../lib/api/types';
import { current, changed, loadCatalog, onChange } from '../lib/session';
import { explain } from '../lib/words';
import { bookingCard } from './cards';
import { $, el, isShown, say, whenShown } from '@trindade/api-console/dom';

const list = $('[data-mine-list]');
const empty = $('[data-mine-empty]');
const result = $('[data-mine-result]');

async function load(): Promise<void> {
	const session = current();
	if (!session) return;
	try {
		const [page, catalog] = await Promise.all([
			call<Page<BookingResponse>>('GET', '/api/v1/bookings/mine?page=0&size=20', {
				token: session.token,
			}),
			loadCatalog(),
		]);
		empty.hidden = page.content.length > 0;
		list.replaceChildren(
			...page.content.map((booking) => {
				const { card, actions } = bookingCard(
					booking,
					catalog,
					`Reserva ${booking.id.slice(0, 8)}`,
				);
				if (booking.status === 'PENDING' || booking.status === 'CONFIRMED') {
					const cancel = el(
						'button',
						{ type: 'button', class: 'btn btn-quiet btn-small' },
						'Cancelar',
					);
					cancel.addEventListener('click', () => void cancelBooking(booking.id));
					actions.append(cancel);
				}
				return card;
			}),
		);
	} catch (error) {
		say(result, explain(error));
	}
}

async function cancelBooking(id: string): Promise<void> {
	const session = current();
	if (!session) return;
	try {
		await call('POST', `/api/v1/bookings/${id}/cancel`, { token: session.token });
		say(result, 'Reserva cancelada. O horário voltou a ficar livre na hora.', 'ok');
		changed();
	} catch (error) {
		say(result, explain(error));
	}
}

whenShown('minhas', () => {
	result.textContent = '';
	void load();
});

onChange(() => {
	if (isShown('minhas')) void load();
});

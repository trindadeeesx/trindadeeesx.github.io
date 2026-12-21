// "Minhas reservas": GET /bookings/mine as small appointment cards, with the customer's cancel.
import { $, el, isShown, say, whenShown } from '@trindade/api-console/dom';
import { call } from '../lib/api/client';
import { dayParts, localDate, localTime } from '../lib/api/time';
import type { BookingResponse, Page } from '../lib/api/types';
import { changed, current, loadCatalog, onChange } from '../lib/session';
import { explain, statusLabel } from '../lib/words';

const list = $('[data-mine-list]');
const empty = $('[data-mine-empty]');
const result = $('[data-mine-result]');
const who = $('[data-mine-who]');

async function load(): Promise<void> {
	const session = current();
	if (!session) return;
	if (session.who !== 'customer') {
		who.textContent = 'Você está como recepção. Entre como Lia, cliente, pra ver as reservas dela.';
		list.replaceChildren();
		empty.hidden = true;
		return;
	}
	who.textContent = `Reservas de ${session.name}, da mais recente pra mais antiga.`;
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
				const start = new Date(booking.startsAt);
				const parts = dayParts(localDate(start));
				const service = catalog.services.find((s) => s.id === booking.serviceId)?.name;
				const resource = catalog.resources.find((r) => r.id === booking.resourceId)?.name;
				const side = el(
					'div',
					{ class: 'side' },
					el('span', { class: 'pill' }, statusLabel[booking.status]),
				);
				if (booking.status === 'PENDING' || booking.status === 'CONFIRMED') {
					const cancel = el(
						'button',
						{ type: 'button', class: 'btn btn-quiet btn-small' },
						'Cancelar',
					);
					cancel.addEventListener('click', () => void cancelBooking(booking.id));
					side.append(cancel);
				}
				return el(
					'li',
					{ 'data-status': booking.status },
					el(
						'div',
						{ class: 'date' },
						el('strong', {}, parts.day),
						el('span', {}, `${parts.month}, ${parts.weekday}`),
					),
					el(
						'div',
						{ class: 'what' },
						el('strong', {}, `${service ?? 'Serviço'} com ${resource ?? '?'}`),
						el('span', {}, `${localTime(start)} às ${localTime(new Date(booking.endsAt))}`),
					),
					side,
				);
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

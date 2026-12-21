// Fills the shared booking card template for the customer's and the staff's lists.
import { localDate, localTime, longDayLabel } from '../lib/api/time';
import type { BookingResponse, ResourceResponse, ServiceResponse } from '../lib/api/types';
import { statusLabel } from '../lib/words';
import { $ } from '@trindade/api-console/dom';

const template = $<HTMLTemplateElement>('[data-booking-card]');

export function bookingCard(
	booking: BookingResponse,
	catalog: { resources: ResourceResponse[]; services: ServiceResponse[] },
	meta: string,
): { card: HTMLElement; actions: HTMLElement } {
	const card = template.content.firstElementChild?.cloneNode(true);
	if (!(card instanceof HTMLElement)) throw new Error('Missing booking card template');
	const start = new Date(booking.startsAt);
	const service = catalog.services.find((s) => s.id === booking.serviceId);
	const resource = catalog.resources.find((r) => r.id === booking.resourceId);
	card.dataset.status = booking.status;
	$('[data-time]', card).textContent = `${localTime(start)}–${localTime(new Date(booking.endsAt))}`;
	$('[data-date]', card).textContent = longDayLabel(localDate(start));
	$('[data-service]', card).textContent =
		`${service?.name ?? 'Serviço'} com ${resource?.name ?? '?'}`;
	$('[data-meta]', card).textContent = meta;
	$('[data-status-label]', card).textContent = statusLabel[booking.status];
	return { card, actions: $('[data-actions]', card) };
}

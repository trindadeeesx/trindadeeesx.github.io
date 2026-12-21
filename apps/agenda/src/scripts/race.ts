// The race inside the reception: 20 customers book the same time at once. booking-api lets one
// through (201) and turns the others away (409); the reception then opens on that day.
import { $, whenShown } from '@trindade/api-console/dom';
import { call, callTogether } from '../lib/api/client';
import { addDays, localDate, localTime, longDayLabel } from '../lib/api/time';
import type {
	ApiRequest,
	AvailabilityResponse,
	BookingResponse,
	TokenResponse,
} from '../lib/api/types';
import { changed, loadCatalog } from '../lib/session';
import { explain } from '../lib/words';
import { openDay } from './reception';

const RACERS = 20;
const target = $('[data-race-target]');
const run = $<HTMLButtonElement>('[data-race-run]');
const seats = [...document.querySelectorAll<HTMLElement>('[data-race-seat]')];
const summary = $('[data-race-summary]');
let slot: { resourceId: string; serviceId: string; startsAt: string } | null = null;
let tokens: string[] = [];

/** The first free start for the first service, looking up to two weeks ahead. */
async function findSlot(label = 'O horário em disputa'): Promise<void> {
	slot = null;
	run.disabled = true;
	target.textContent = 'Procurando um horário livre...';
	try {
		const { resources, services } = await loadCatalog();
		const resource = resources.at(-1);
		const service = services[0];
		if (!resource || !service) return;
		for (let offset = 1; offset <= 14 && !slot; offset++) {
			const date = addDays(localDate(new Date()), offset);
			const query = new URLSearchParams({ serviceId: service.id, date });
			const free = await call<AvailabilityResponse>(
				'GET',
				`/api/v1/resources/${resource.id}/availability?${query.toString()}`,
			);
			const startsAt = free.startTimes[0];
			if (startsAt) slot = { resourceId: resource.id, serviceId: service.id, startsAt };
		}
		if (!slot) {
			target.textContent = 'Não achei horário livre nas próximas duas semanas.';
			return;
		}
		const start = new Date(slot.startsAt);
		target.textContent = `${label}: ${service.name} com ${resource.name}, ${longDayLabel(localDate(start))}, às ${localTime(start)}.`;
		run.disabled = false;
	} catch (error) {
		target.textContent = explain(error);
	}
}

/** Twenty customer accounts, signed up together the first time. */
async function racers(): Promise<string[]> {
	if (tokens.length === RACERS) return tokens;
	const stamp = crypto.randomUUID().slice(0, 6);
	const requests: ApiRequest[] = Array.from({ length: RACERS }, (_, index) => ({
		method: 'POST',
		path: '/api/v1/auth/register',
		body: {
			name: `Cliente ${String(index + 1)}`,
			email: `disputa-${stamp}-${String(index + 1)}@exemplo.com`,
			password: `senha-${stamp}-teste`,
		},
	}));
	const responses = await callTogether('20 clientes criam conta', requests);
	tokens = responses.map((r) => (r?.body as TokenResponse | null)?.token ?? '').filter(Boolean);
	return tokens;
}

run.addEventListener('click', () => {
	void (async () => {
		if (!slot) return;
		run.disabled = true;
		summary.textContent = '';
		for (const seat of seats) {
			seat.dataset.state = 'sent';
			$('[data-race-code]', seat).textContent = 'pediu';
		}
		try {
			const players = await racers();
			const body = { ...slot, note: 'horário disputado' };
			const responses = await callTogether(
				`${String(players.length)} clientes pedem o mesmo horário ao mesmo tempo`,
				players.map((token) => ({ method: 'POST', path: '/api/v1/bookings', token, body })),
			);
			const winners: BookingResponse[] = [];
			for (const [index, response] of responses.entries()) {
				const won = response?.status === 201;
				if (won) winners.push(response.body as BookingResponse);
				const seat = seats[index];
				if (!seat) continue;
				seat.dataset.state = won ? 'won' : 'lost';
				$('[data-race-code]', seat).textContent = won ? 'conseguiu' : 'ocupado';
			}
			const others = String(responses.length - winners.length);
			const made = winners[0];
			summary.textContent = made
				? `Uma pessoa conseguiu e as outras ${others} viram "horário ocupado". A reserva já está na agenda acima.`
				: `Ninguém conseguiu: as ${others} viram "horário ocupado".`;
			summary.dataset.tone = 'ok';
			// The reception reloads on that day with the booking picked; otherwise, as it is.
			if (made) openDay(localDate(new Date(made.startsAt)), made.id);
			else changed();
		} catch (error) {
			summary.textContent = explain(error);
			summary.dataset.tone = 'error';
		}
		await findSlot('Próxima rodada');
	})();
});

whenShown('recepcao', () => void findSlot());

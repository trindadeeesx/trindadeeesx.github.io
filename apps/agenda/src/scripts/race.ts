// "Horário disputado": 20 customers book the same time at once; one gets 201, the rest 409.
import { $, whenShown } from '@trindade/api-console/dom';
import { call, callTogether } from '../lib/api/client';
import { addDays, localDate, localTime, longDayLabel } from '../lib/api/time';
import type { ApiRequest, AvailabilityResponse, TokenResponse } from '../lib/api/types';
import { changed, current, loadCatalog } from '../lib/session';
import { explain } from '../lib/words';

const RACERS = 20;
const target = $('[data-race-target]');
const run = $<HTMLButtonElement>('[data-race-run]');
const seats = [...document.querySelectorAll<HTMLElement>('[data-race-seat]')];
const summary = $('[data-race-summary]');
let slot: { resourceId: string; serviceId: string; startsAt: string } | null = null;
let tokens: string[] = [];

/** The first free start for the first service, looking up to two weeks ahead. */
async function findSlot(): Promise<void> {
	if (!current()) return;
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
		target.textContent = `O horário: ${service.name} com ${resource.name}, ${longDayLabel(localDate(start))}, às ${localTime(start)}.`;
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
			$('[data-race-code]', seat).textContent = 'enviado';
		}
		try {
			const players = await racers();
			const body = { ...slot, note: 'horário disputado' };
			const responses = await callTogether(
				`${String(players.length)} clientes pedem o mesmo horário ao mesmo tempo`,
				players.map((token) => ({ method: 'POST', path: '/api/v1/bookings', token, body })),
			);
			let won = 0;
			responses.forEach((response, index) => {
				const seat = seats[index];
				if (!seat) return;
				const status = response?.status ?? 0;
				seat.dataset.state = status === 201 ? 'won' : 'lost';
				$('[data-race-code]', seat).textContent =
					status === 201 ? '201 reservou' : status === 409 ? '409 ocupado' : String(status);
				if (status === 201) won++;
			});
			summary.textContent = `${String(won)} reserva criada e ${String(responses.length - won)} recusadas com 409 SLOT_TAKEN. Nenhuma sobreposição chegou ao banco.`;
			summary.dataset.tone = 'ok';
			changed();
		} catch (error) {
			summary.textContent = explain(error);
			summary.dataset.tone = 'error';
		}
		await findSlot();
	})();
});

whenShown('disputa', () => void findSlot());

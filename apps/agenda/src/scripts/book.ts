// "Agendar": service, professional and day choose which availability to ask for; the visitor
// picks a free start and books it.
import { call } from '../lib/api/client';
import { addDays, dayLabel, localDate, localTime, longDayLabel } from '../lib/api/time';
import type { AvailabilityResponse, BookingResponse } from '../lib/api/types';
import { current, changed, loadCatalog, onChange } from '../lib/session';
import { brl, explain } from '../lib/words';
import { $, chip, say } from '@trindade/api-console/dom';

const form = $<HTMLFormElement>('[data-book]');
const servicesBox = $('[data-services]', form);
const resourcesBox = $('[data-resources]', form);
const daysBox = $('[data-days]', form);
const slotsBox = $('[data-slots]', form);
const hint = $('[data-slots-hint]', form);
const summary = $('[data-book-summary]', form);
const submit = $<HTMLButtonElement>('[data-book-submit]', form);
const result = $('[data-book-result]', form);
const DAYS_SHOWN = 10;

let request = 0;
// On the first visit, a closed day moves the picker to the next day with free times.
let findOpenDay = true;

function value(name: string): string {
	const checked = form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
	return checked?.value ?? '';
}

function check(name: string, wanted: string): void {
	const input = form.querySelector<HTMLInputElement>(`input[name="${name}"][value="${wanted}"]`);
	if (input) input.checked = true;
}

async function renderCatalog(): Promise<void> {
	const { resources, services } = await loadCatalog();
	const keepService = value('service');
	const keepResource = value('resource');
	servicesBox.replaceChildren(
		...services.map((s) =>
			chip('service', s.id, s.name, `${String(s.durationMinutes)} min · ${brl(s.price)}`),
		),
	);
	resourcesBox.replaceChildren(...resources.map((r) => chip('resource', r.id, r.name)));
	check('service', keepService || (services[0]?.id ?? ''));
	check('resource', keepResource || (resources[0]?.id ?? ''));
	if (!value('day')) {
		const today = localDate(new Date());
		daysBox.replaceChildren(
			...Array.from({ length: DAYS_SHOWN }, (_, offset) => {
				const date = addDays(today, offset);
				const { weekday, day } = dayLabel(date);
				return chip('day', date, offset === 0 ? 'Hoje' : offset === 1 ? 'Amanhã' : weekday, day);
			}),
		);
		check('day', today);
	}
}

async function renderSlots(): Promise<void> {
	const resourceId = value('resource');
	const serviceId = value('service');
	const date = value('day');
	if (!resourceId || !serviceId || !date) return;
	const mine = ++request;
	hint.textContent = 'Procurando horários livres...';
	slotsBox.replaceChildren();
	updateSummary();
	try {
		const query = new URLSearchParams({ serviceId, date });
		const availability = await call<AvailabilityResponse>(
			'GET',
			`/api/v1/resources/${resourceId}/availability?${query.toString()}`,
		);
		if (mine !== request) return;
		const times = availability.startTimes;
		const next = addDays(date, 1);
		if (!times.length && findOpenDay && form.querySelector(`input[name="day"][value="${next}"]`)) {
			check('day', next);
			await renderSlots();
			return;
		}
		findOpenDay = false;
		hint.textContent = times.length
			? `${String(times.length)} horários livres em ${longDayLabel(date)}.`
			: `Nenhum horário livre em ${longDayLabel(date)}. O salão pode estar fechado, ou já passou do horário. Tente outro dia.`;
		slotsBox.replaceChildren(...times.map((time) => chip('slot', time, localTime(new Date(time)))));
	} catch (error) {
		if (mine === request) hint.textContent = explain(error);
	}
}

function updateSummary(): void {
	const slot = value('slot');
	submit.disabled = !slot;
	if (!slot) {
		summary.textContent = 'Escolha um horário.';
		return;
	}
	const service = form
		.querySelector(`input[name="service"]:checked`)
		?.parentElement?.querySelector('span')?.textContent;
	const resource = form.querySelector(`input[name="resource"]:checked`)?.parentElement?.textContent;
	summary.textContent = `${service ?? ''} com ${resource ?? ''}, ${longDayLabel(value('day'))}, às ${localTime(new Date(slot))}.`;
}

form.addEventListener('change', (event) => {
	const name = (event.target as HTMLInputElement).name;
	result.textContent = '';
	findOpenDay = false;
	if (name === 'slot') updateSummary();
	else if (name !== 'note') void renderSlots();
});

form.addEventListener('submit', (event) => {
	event.preventDefault();
	void (async () => {
		const session = current();
		if (!session) return;
		submit.disabled = true;
		try {
			const note = (form.elements.namedItem('note') as HTMLInputElement).value.trim();
			const booking = await call<BookingResponse>('POST', '/api/v1/bookings', {
				token: session.token,
				body: {
					resourceId: value('resource'),
					serviceId: value('service'),
					startsAt: value('slot'),
					...(note ? { note } : {}),
				},
			});
			say(
				result,
				`Reservado para ${longDayLabel(localDate(new Date(booking.startsAt)))}, às ${localTime(new Date(booking.startsAt))}. A reserva começa aguardando a confirmação do salão.`,
				'ok',
			);
			(form.elements.namedItem('note') as HTMLInputElement).value = '';
			changed();
		} catch (error) {
			say(result, explain(error));
			await renderSlots();
		}
	})();
});

onChange(() => {
	if (!current()) return;
	void renderCatalog().then(renderSlots);
});

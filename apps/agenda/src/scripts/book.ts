// "Agendar": the service menu, the professionals, the day strip and the free times. Each pick
// asks booking-api for availability again and fills the appointment card; "Reservar" books it,
// and then the same button starts another booking.
import { $, el, say } from '@trindade/api-console/dom';
import { ApiFailure, call } from '../lib/api/client';
import { addDays, dayParts, localDate, localTime, longDayLabel } from '../lib/api/time';
import type {
	AvailabilityResponse,
	BookingResponse,
	ResourceResponse,
	WorkingHoursResponse,
} from '../lib/api/types';
import { changed, current, loadCatalog, onChange } from '../lib/session';
import { brl, explain } from '../lib/words';
import { fill, stampCard } from './card';

const form = $<HTMLFormElement>('[data-book]');
const servicesBox = $('[data-services]', form);
const resourcesBox = $('[data-resources]', form);
const daysBox = $('[data-days]', form);
const slotsBox = $('[data-slots]', form);
const hint = $('[data-slots-hint]', form);
const submit = $<HTMLButtonElement>('[data-book-submit]');
const result = $('[data-book-result]');
const DAYS_SHOWN = 14;
const week = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
const weekShort = ['seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.', 'dom.'];

const BOOK_LABEL = 'Reservar este horário';
let request = 0;
// After a booking, the submit button offers another one instead.
let booked = false;
let signedAs = '';
// On the first visit, a closed day moves the picker to the next day with free times.
let findOpenDay = true;

function value(name: string): string {
	return form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? '';
}

function check(name: string, wanted: string): void {
	const input = form.querySelector<HTMLInputElement>(`input[name="${name}"][value="${wanted}"]`);
	if (input) input.checked = true;
}

function radio(name: string, value: string): HTMLInputElement {
	return el('input', { type: 'radio', name, value });
}

/** "ter. a sáb." from the windows a professional works in. */
function workDays(windows: WorkingHoursResponse[]): string {
	const days = [...new Set(windows.map((w) => week.indexOf(w.day)))]
		.filter((d) => d >= 0)
		.sort((a, b) => a - b);
	const first = days[0];
	const last = days.at(-1);
	if (first === undefined || last === undefined) return 'sem horário';
	const together = last - first + 1 === days.length;
	return together && days.length > 2
		? `${weekShort[first] ?? ''} a ${weekShort[last] ?? ''}`
		: days.map((d) => weekShort[d]).join(', ');
}

async function professional(resource: ResourceResponse): Promise<HTMLLabelElement> {
	const windows = await call<WorkingHoursResponse[]>(
		'GET',
		`/api/v1/resources/${resource.id}/working-hours`,
	);
	return el(
		'label',
		{},
		radio('resource', resource.id),
		el('span', { class: 'face', 'aria-hidden': 'true' }, resource.name.charAt(0)),
		el(
			'span',
			{ class: 'who' },
			el('strong', {}, resource.name),
			el('small', {}, `Atende ${workDays(windows)}`),
		),
	);
}

async function renderCatalog(): Promise<void> {
	const { resources, services } = await loadCatalog();
	const keepService = value('service');
	const keepResource = value('resource');
	servicesBox.replaceChildren(
		...services.map((s) =>
			el(
				'label',
				{},
				radio('service', s.id),
				el('span', { class: 'name' }, s.name),
				el('span', { class: 'length' }, `${String(s.durationMinutes)} minutos`),
				el('span', { class: 'price' }, brl(s.price)),
			),
		),
	);
	if (!resourcesBox.childElementCount)
		resourcesBox.replaceChildren(...(await Promise.all(resources.map(professional))));
	check('service', keepService || (services[0]?.id ?? ''));
	check('resource', keepResource || (resources[0]?.id ?? ''));
	if (!value('day')) {
		const today = localDate(new Date());
		daysBox.replaceChildren(
			...Array.from({ length: DAYS_SHOWN }, (_, offset) => {
				const date = addDays(today, offset);
				const parts = dayParts(date);
				return el(
					'label',
					{ 'aria-label': longDayLabel(date) },
					radio('day', date),
					el('span', { class: 'weekday' }, offset === 0 ? 'hoje' : parts.weekday),
					el('span', { class: 'date' }, parts.day),
					el('span', { class: 'month' }, parts.month),
				);
			}),
		);
		check('day', today);
	}
}

function period(time: string): string {
	const hour = Number(time.slice(0, 2));
	return hour < 12 ? 'Manhã' : hour < 18 ? 'Tarde' : 'Noite';
}

function renderTimes(times: string[]): void {
	const groups = new Map<string, HTMLLabelElement[]>();
	for (const start of times) {
		const time = localTime(new Date(start));
		const label = el('label', {}, radio('slot', start), time);
		const name = period(time);
		groups.set(name, [...(groups.get(name) ?? []), label]);
	}
	slotsBox.replaceChildren(
		...[...groups].map(([name, labels]) =>
			el(
				'div',
				{ class: 'period', role: 'group', 'aria-label': name },
				el('span', { class: 'period-name' }, name),
				el('div', { class: 'times' }, ...labels),
			),
		),
	);
}

/** Asks for the free times again; `keepCard` leaves the card and its stamp alone. */
async function renderSlots(keepCard = false): Promise<void> {
	const resourceId = value('resource');
	const serviceId = value('service');
	const date = value('day');
	if (!resourceId || !serviceId || !date) return;
	const mine = ++request;
	hint.textContent = 'Procurando horários livres...';
	slotsBox.replaceChildren();
	if (!keepCard) updateCard();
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
			: `Nenhum horário livre em ${longDayLabel(date)}. O salão pode estar fechado, ou o dia já passou. Tente outro.`;
		renderTimes(times);
	} catch (error) {
		if (mine === request) hint.textContent = explain(error);
	}
}

function picked(name: string, part: string): string {
	return (
		form.querySelector(`input[name="${name}"]:checked`)?.parentElement?.querySelector(part)
			?.textContent ?? ''
	);
}

function updateCard(): void {
	const slot = value('slot');
	const day = value('day');
	booked = false;
	submit.textContent = BOOK_LABEL;
	submit.disabled = !slot;
	const parts = day ? dayParts(day) : null;
	fill({
		day: parts ? `${parts.weekday} ${parts.day} ${parts.month}` : '',
		time: slot ? localTime(new Date(slot)) : '',
		service: picked('service', '.name'),
		with: picked('resource', 'strong'),
	});
}

form.addEventListener('change', (event) => {
	const name = (event.target as HTMLInputElement).name;
	result.textContent = '';
	findOpenDay = false;
	if (name === 'slot') updateCard();
	else if (name !== 'note') void renderSlots();
});

/** Back to a blank pick, keeping the service, the professional and the day. */
function bookAnother(): void {
	updateCard();
	result.textContent = '';
	form.querySelector<HTMLInputElement>('input[name="slot"]')?.focus();
}

form.addEventListener('submit', (event) => {
	event.preventDefault();
	if (booked) {
		bookAnother();
		return;
	}
	void (async () => {
		const session = current();
		if (!session) return;
		submit.disabled = true;
		const note = (form.elements.namedItem('note') as HTMLTextAreaElement).value.trim();
		try {
			const made = await call<BookingResponse>('POST', '/api/v1/bookings', {
				token: session.token,
				body: {
					resourceId: value('resource'),
					serviceId: value('service'),
					startsAt: value('slot'),
					...(note ? { note } : {}),
				},
			});
			const start = new Date(made.startsAt);
			stampCard('Reservado', 'ok');
			say(
				result,
				`Reservado para ${longDayLabel(localDate(start))}, às ${localTime(start)}. O salão ainda confirma: acompanhe em "Minhas reservas".`,
				'ok',
			);
			(form.elements.namedItem('note') as HTMLTextAreaElement).value = '';
			booked = true;
			submit.textContent = 'Agendar outro horário';
			submit.disabled = false;
			changed();
		} catch (error) {
			const taken = error instanceof ApiFailure && error.code === 'SLOT_TAKEN';
			stampCard(taken ? 'Horário ocupado' : 'Não reservado', 'error');
			say(result, explain(error));
		}
		await renderSlots(true);
	})();
});

onChange(() => {
	const session = current();
	if (session?.who !== 'customer' || session.token === signedAs) return;
	signedAs = session.token;
	void renderCatalog().then(() => renderSlots());
});

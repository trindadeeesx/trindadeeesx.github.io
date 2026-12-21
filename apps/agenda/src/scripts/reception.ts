// "Recepção": GET /bookings?date= drawn as the salon book, one column per professional, and the
// moves each status allows (confirm, complete, no-show, cancel). Only the staff session reads it.
import { $, el, isShown, say, whenShown } from '@trindade/api-console/dom';
import { call } from '../lib/api/client';
import { addDays, localDate, localTime, longDayLabel } from '../lib/api/time';
import { transitions, type BookingResponse, type Page } from '../lib/api/types';
import { changed, current, loadCatalog, onChange } from '../lib/session';
import { actionLabel, actionPath, explain, statusLabel } from '../lib/words';

const OPENS = 8;
const CLOSES = 20;
const HOUR_PX = 56;
const dayLabel = $('[data-day-label]');
const count = $('[data-day-count]');
const sheet = $('[data-sheet]');
const detail = $('[data-detail]');
const result = $('[data-reception-result]');
let day = localDate(new Date());
let picked = '';
// Only the latest request draws, so a slow answer for another day never overwrites it.
let drawing = 0;
// The first time the reception opens, an empty day moves on to the next one with bookings.
let findBusyDay = true;

function showDay(): void {
	const today = localDate(new Date());
	const name = day === today ? 'Hoje' : day === addDays(today, 1) ? 'Amanhã' : '';
	const long = longDayLabel(day);
	dayLabel.textContent = name ? `${name}, ${long.split(', ')[1] ?? ''}` : long;
}

function minutesFromOpening(instant: Date): number {
	const [hours, minutes] = localTime(instant).split(':').map(Number);
	return ((hours ?? 0) - OPENS) * 60 + (minutes ?? 0);
}

async function load(): Promise<void> {
	// The tab signs in as the reception; until then there is nothing to draw.
	if (current()?.who === 'staff') await fetchDay();
}

/** Opens a given day, with one of its bookings picked (used after the race). */
export function openDay(date: string, bookingId: string): void {
	findBusyDay = false;
	day = date;
	picked = bookingId;
	void fetchDay();
}

async function fetchDay(): Promise<void> {
	const session = current();
	if (session?.who !== 'staff') return;
	const mine = ++drawing;
	showDay();
	try {
		const query = new URLSearchParams({ date: day, page: '0', size: '50' });
		const [page, catalog] = await Promise.all([
			call<Page<BookingResponse>>('GET', `/api/v1/bookings?${query.toString()}`, {
				token: session.token,
			}),
			loadCatalog(),
		]);
		if (mine !== drawing) return;
		const today = localDate(new Date());
		if (!page.content.length && findBusyDay && day < addDays(today, 6)) {
			day = addDays(day, 1);
			await fetchDay();
			return;
		}
		findBusyDay = false;
		const active = page.content.filter((b) => b.status !== 'CANCELLED');
		const cancelled = page.content.length - active.length;
		count.textContent = `${String(active.length)} ${active.length === 1 ? 'reserva' : 'reservas'}${cancelled ? `, ${String(cancelled)} cancelada${cancelled > 1 ? 's' : ''}` : ''}`;
		const hours = CLOSES - OPENS;
		sheet.style.setProperty('--columns', String(catalog.resources.length));
		sheet.style.setProperty('--hours', String(hours));
		const gutter = el(
			'div',
			{ class: 'gutter', 'aria-hidden': 'true' },
			...Array.from({ length: hours - 1 }, (_, i) => {
				const mark = el('span', { class: 'hour' }, `${String(OPENS + i + 1)}h`);
				mark.style.top = `${String((i + 1) * HOUR_PX)}px`;
				return mark;
			}),
		);
		const columns = catalog.resources.map((resource) => {
			const column = el('div', { class: 'column', role: 'group', 'aria-label': resource.name });
			for (const booking of active.filter((b) => b.resourceId === resource.id)) {
				const start = new Date(booking.startsAt);
				const end = new Date(booking.endsAt);
				const service = catalog.services.find((s) => s.id === booking.serviceId)?.name ?? 'Serviço';
				const block = el(
					'button',
					{
						type: 'button',
						class: end.getTime() - start.getTime() < 45 * 60_000 ? 'slot short' : 'slot',
						'data-status': booking.status,
						'aria-pressed': String(booking.id === picked),
					},
					el('strong', {}, `${localTime(start)} ${service}`),
					el('span', {}, statusLabel[booking.status]),
				);
				block.style.top = `${String((minutesFromOpening(start) / 60) * HOUR_PX + 1)}px`;
				block.style.height = `${String(((end.getTime() - start.getTime()) / 3_600_000) * HOUR_PX - 2)}px`;
				block.addEventListener('click', () => {
					picked = booking.id;
					for (const other of sheet.querySelectorAll('.slot'))
						other.setAttribute('aria-pressed', 'false');
					block.setAttribute('aria-pressed', 'true');
					showDetail(booking, service, resource.name);
				});
				column.append(block);
			}
			return column;
		});
		sheet.replaceChildren(
			el(
				'div',
				{ class: 'heads' },
				el('span', {}),
				...catalog.resources.map((r) =>
					el(
						'span',
						{ class: 'head' },
						el('span', { class: 'face', 'aria-hidden': 'true' }, r.name.charAt(0)),
						r.name,
					),
				),
			),
			el('div', { class: 'body' }, gutter, ...columns),
		);
		const still = active.find((b) => b.id === picked);
		if (still) {
			const service = catalog.services.find((s) => s.id === still.serviceId)?.name ?? 'Serviço';
			const resource = catalog.resources.find((r) => r.id === still.resourceId)?.name ?? '?';
			showDetail(still, service, resource);
		} else clearDetail();
	} catch (error) {
		say(result, explain(error));
	}
}

function clearDetail(): void {
	picked = '';
	detail.replaceChildren(
		el(
			'p',
			{ class: 'hint' },
			'Escolha uma reserva na agenda pra confirmar, concluir ou cancelar.',
		),
	);
}

function showDetail(booking: BookingResponse, service: string, resource: string): void {
	const start = new Date(booking.startsAt);
	const moves = el('div', { class: 'moves' });
	for (const target of transitions[booking.status]) {
		const path = actionPath[target];
		if (!path) continue;
		const button = el(
			'button',
			{
				type: 'button',
				class: target === 'CANCELLED' ? 'btn btn-quiet btn-small' : 'btn btn-small',
			},
			actionLabel[target] ?? target,
		);
		button.addEventListener('click', () => void move(booking.id, path));
		moves.append(button);
	}
	const rows: [string, string][] = [
		['Serviço', `${service} com ${resource}`],
		['Situação', statusLabel[booking.status]],
	];
	if (booking.note) rows.push(['Recado', booking.note]);
	detail.replaceChildren(
		el(
			'div',
			{ class: 'picked' },
			el('p', { class: 'time' }, `${localTime(start)} às ${localTime(new Date(booking.endsAt))}`),
			el('dl', {}, ...rows.flatMap(([term, text]) => [el('dt', {}, term), el('dd', {}, text)])),
			moves.childElementCount
				? moves
				: el('p', { class: 'hint' }, 'Essa reserva já está encerrada.'),
		),
	);
}

async function move(id: string, path: string): Promise<void> {
	const session = current();
	if (!session) return;
	try {
		await call('POST', `/api/v1/bookings/${id}/${path}`, { token: session.token });
		result.textContent = '';
		changed();
	} catch (error) {
		say(result, explain(error));
	}
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-day-move]')) {
	button.addEventListener('click', () => {
		findBusyDay = false;
		day = addDays(day, Number(button.dataset.dayMove));
		result.textContent = '';
		clearDetail();
		void fetchDay();
	});
}

whenShown('recepcao', () => {
	result.textContent = '';
	void load();
});

onChange(() => {
	if (isShown('recepcao')) void load();
});

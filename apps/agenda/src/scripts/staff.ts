// "Agenda do dia": GET /bookings?date= for staff, with the moves each status allows.
import { call } from '../lib/api/client';
import { addDays, localDate, longDayLabel } from '../lib/api/time';
import { transitions, type BookingResponse, type Page } from '../lib/api/types';
import { current, changed, loadCatalog, onChange } from '../lib/session';
import { actionLabel, actionPath, explain } from '../lib/words';
import { bookingCard } from './cards';
import { $, el, isShown, say, whenShown } from '@trindade/api-console/dom';

const list = $('[data-staff-list]');
const empty = $('[data-staff-empty]');
const result = $('[data-staff-result]');
const locked = $('[data-staff-locked]');
const dayLabel = $('[data-staff-day-label]');
const resourceSelect = $<HTMLSelectElement>('[data-staff-resource]');
let day = localDate(new Date());
// The first time staff open the agenda, an empty day moves on to the next one with bookings.
let findBusyDay = true;

function showDay(): void {
	const today = localDate(new Date());
	const name =
		day === today
			? 'Hoje'
			: day === addDays(today, 1)
				? 'Amanhã'
				: day === addDays(today, -1)
					? 'Ontem'
					: '';
	dayLabel.textContent = name
		? `${name}, ${longDayLabel(day).split(', ')[1] ?? ''}`
		: longDayLabel(day);
}

async function load(): Promise<void> {
	const session = current();
	if (!session) return;
	showDay();
	const catalog = await loadCatalog();
	if (resourceSelect.options.length === 1) {
		resourceSelect.append(...catalog.resources.map((r) => el('option', { value: r.id }, r.name)));
	}
	const asCustomer = session.who === 'customer';
	locked.hidden = !asCustomer;
	if (asCustomer) {
		list.replaceChildren();
		empty.hidden = true;
		return;
	}
	await fetchAgenda();
}

async function fetchAgenda(): Promise<void> {
	const session = current();
	if (!session) return;
	const query = new URLSearchParams({ date: day, page: '0', size: '50' });
	if (resourceSelect.value) query.set('resourceId', resourceSelect.value);
	try {
		const [page, catalog] = await Promise.all([
			call<Page<BookingResponse>>('GET', `/api/v1/bookings?${query.toString()}`, {
				token: session.token,
			}),
			loadCatalog(),
		]);
		if (!page.content.length && findBusyDay && day < addDays(localDate(new Date()), 6)) {
			day = addDays(day, 1);
			showDay();
			await fetchAgenda();
			return;
		}
		findBusyDay = false;
		empty.hidden = page.content.length > 0;
		list.replaceChildren(
			...page.content.map((booking) => {
				const { card, actions } = bookingCard(
					booking,
					catalog,
					`Cliente ${booking.customerId.slice(0, 8)}`,
				);
				for (const target of transitions[booking.status]) {
					const path = actionPath[target];
					if (!path) continue;
					const button = el(
						'button',
						{ type: 'button', class: 'btn btn-quiet btn-small' },
						actionLabel[target] ?? target,
					);
					button.addEventListener('click', () => void move(booking.id, path));
					actions.append(button);
				}
				return card;
			}),
		);
	} catch (error) {
		list.replaceChildren();
		empty.hidden = true;
		say(result, explain(error));
	}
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

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-staff-day]')) {
	button.addEventListener('click', () => {
		findBusyDay = false;
		day = addDays(day, Number(button.dataset.staffDay));
		result.textContent = '';
		void load();
	});
}

resourceSelect.addEventListener('change', () => void fetchAgenda());

// A customer asking for the agenda anyway: the API answers 403.
$('[data-staff-try]').addEventListener('click', () => {
	result.textContent = '';
	void fetchAgenda();
});

whenShown('equipe', () => {
	result.textContent = '';
	void load();
});

onChange(() => {
	if (isShown('equipe')) void load();
});

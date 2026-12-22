// The umbrella booking page: lists the next open days, turns the number of people into combos
// (two chairs each) and the total, and on submit shows a toast. Nothing is sent.
import { toast } from '@trindade/ui/scripts/toast';

const form = document.querySelector<HTMLFormElement>('[data-umbrella-booking]');
const daysBox = document.querySelector<HTMLElement>('[data-days]');
const peopleOut = document.querySelector<HTMLOutputElement>('[data-people]');
const combosHint = document.querySelector<HTMLElement>('[data-combos-hint]');
const summary = document.querySelector<HTMLElement>('[data-summary]');
const total = document.querySelector<HTMLElement>('[data-total]');
const error = document.querySelector<HTMLElement>('[data-booking-error]');

const PRICE = Number(form?.dataset['price'] ?? 0);
const CHAIRS_PER_COMBO = 2;
const MIN_PEOPLE = 1;
const MAX_PEOPLE = 12;
const DAYS_SHOWN = 8;
const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
const dayMonth = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });
const longDay = new Intl.DateTimeFormat('pt-BR', {
	weekday: 'long',
	day: 'numeric',
	month: 'long',
});

let people = 2;

/** hours.json: every day in the season (December to March), Friday to Sunday the rest of the year. */
function isOpen(date: Date): boolean {
	const month = date.getMonth();
	const inSeason = month === 11 || month <= 2;
	return inSeason || [0, 5, 6].includes(date.getDay());
}

function isoDate(date: Date): string {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function buildDays(): void {
	const cursor = new Date();
	cursor.setHours(0, 0, 0, 0);
	// After 15h it is too late to set up an umbrella today.
	if (new Date().getHours() >= 15) cursor.setDate(cursor.getDate() + 1);
	const labels: HTMLLabelElement[] = [];
	while (labels.length < DAYS_SHOWN) {
		if (isOpen(cursor)) {
			const label = document.createElement('label');
			const input = document.createElement('input');
			input.type = 'radio';
			input.name = 'dia';
			input.value = isoDate(cursor);
			const span = document.createElement('span');
			const today = isoDate(cursor) === isoDate(new Date());
			span.textContent = today ? 'hoje' : weekday.format(cursor).replace('.', '');
			const small = document.createElement('small');
			small.textContent = dayMonth.format(cursor);
			span.append(small);
			label.append(input, span);
			labels.push(label);
		}
		cursor.setDate(cursor.getDate() + 1);
	}
	daysBox?.replaceChildren(...labels);
}

function combos(): number {
	return Math.ceil(people / CHAIRS_PER_COMBO);
}

function chosen(name: string): string | undefined {
	return form?.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value;
}

function update(): void {
	const count = combos();
	if (peopleOut) peopleOut.value = String(people);
	for (const button of document.querySelectorAll<HTMLButtonElement>('[data-people-step]')) {
		const step = Number(button.dataset['peopleStep']);
		button.disabled = step < 0 ? people <= MIN_PEOPLE : people >= MAX_PEOPLE;
	}
	if (combosHint) {
		combosHint.textContent =
			count === 1
				? '1 combo: guarda-sol e 2 cadeiras.'
				: `${count} combos: ${count} guarda-sóis e ${count * CHAIRS_PER_COMBO} cadeiras, um do lado do outro.`;
	}
	if (total) total.textContent = String(count * PRICE);
	const day = chosen('dia');
	if (summary) {
		const who = people === 1 ? '1 pessoa' : `${people} pessoas`;
		summary.textContent = day
			? `${longDay.format(new Date(`${day}T00:00`))}, ${who}, chegando às ${chosen('chegada') ?? ''}.`
			: `${who}. Falta escolher o dia.`;
	}
}

document.querySelector('.people')?.addEventListener('click', (event) => {
	const button = (event.target as Element).closest<HTMLButtonElement>('[data-people-step]');
	if (!button) return;
	people = Math.min(
		Math.max(people + Number(button.dataset['peopleStep']), MIN_PEOPLE),
		MAX_PEOPLE,
	);
	update();
});

form?.addEventListener('change', () => {
	if (error) error.textContent = '';
	update();
});

form?.addEventListener('submit', (event) => {
	event.preventDefault();
	const day = chosen('dia');
	if (!day) {
		if (error) error.textContent = 'Escolhe o dia da reserva.';
		return;
	}
	if (!form.checkValidity()) {
		form.reportValidity();
		return;
	}
	toast(
		`Guarda-sol reservado pra ${longDay.format(new Date(`${day}T00:00`))}! Quiosque demonstrativo, então nada foi enviado.`,
		4500,
	);
	form.reset();
	people = 2;
	update();
});

buildDays();
update();

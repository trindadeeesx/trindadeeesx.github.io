// The table booking page: lists the next open days (closed on Mondays), the times of the chosen
// meal and keeps the order line up to date. On submit it shows a toast; nothing is sent.
import { toast } from '@trindade/ui/scripts/toast';

const form = document.querySelector<HTMLFormElement>('[data-table-booking]');
const daysBox = document.querySelector<HTMLElement>('[data-days]');
const timesBox = document.querySelector<HTMLElement>('[data-times]');
const summary = document.querySelector<HTMLElement>('[data-summary]');
const error = document.querySelector<HTMLElement>('[data-booking-error]');

const DAYS_SHOWN = 10;
/** Last booking slot of each meal (hours.json: lunch 11h30–15h, dinner 18h30–23h). */
const MEALS: Record<string, { first: number; last: number; name: string }> = {
	lunch: { first: 11.5, last: 14, name: 'almoço' },
	dinner: { first: 18.5, last: 21.5, name: 'jantar' },
};
const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
const dayMonth = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });
const longDay = new Intl.DateTimeFormat('pt-BR', {
	weekday: 'long',
	day: 'numeric',
	month: 'long',
});

function isoDate(date: Date): string {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function chip(name: string, value: string, text: string, small?: string): HTMLLabelElement {
	const label = document.createElement('label');
	const input = document.createElement('input');
	input.type = 'radio';
	input.name = name;
	input.value = value;
	const span = document.createElement('span');
	span.textContent = text;
	if (small) {
		const note = document.createElement('small');
		note.textContent = small;
		span.append(note);
	}
	label.append(input, span);
	return label;
}

function buildDays(): void {
	const cursor = new Date();
	cursor.setHours(0, 0, 0, 0);
	const labels: HTMLLabelElement[] = [];
	while (labels.length < DAYS_SHOWN) {
		if (cursor.getDay() !== 1) {
			const today = isoDate(cursor) === isoDate(new Date());
			labels.push(
				chip(
					'dia',
					isoDate(cursor),
					today ? 'hoje' : weekday.format(cursor).replace('.', ''),
					dayMonth.format(cursor),
				),
			);
		}
		cursor.setDate(cursor.getDate() + 1);
	}
	daysBox?.replaceChildren(...labels);
}

function value(name: string): string | undefined {
	return form?.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value;
}

function buildTimes(): void {
	const meal = MEALS[value('refeicao') ?? 'lunch'];
	const day = value('dia');
	if (!meal || !timesBox) return;
	const kept = value('horario');
	const now = new Date();
	const labels: HTMLLabelElement[] = [];
	for (let hour = meal.first; hour <= meal.last; hour += 0.5) {
		const time = `${Math.floor(hour)}h${hour % 1 ? '30' : ''}`;
		if (day === isoDate(now) && hour <= now.getHours() + now.getMinutes() / 60 + 0.5) continue;
		const label = chip('horario', time, time);
		const input = label.querySelector('input');
		if (input && time === kept) input.checked = true;
		labels.push(label);
	}
	timesBox.replaceChildren(...labels);
	if (!labels.length) {
		const empty = document.createElement('p');
		empty.textContent = 'Não dá mais pra reservar essa refeição hoje. Escolha outro dia.';
		timesBox.append(empty);
	}
}

function update(): void {
	if (!summary) return;
	const day = value('dia');
	const time = value('horario');
	const meal = MEALS[value('refeicao') ?? 'lunch']?.name ?? '';
	const people = form?.querySelector<HTMLSelectElement>('[data-people]')?.value ?? '2';
	const who = people === '1' ? '1 pessoa' : `${people} pessoas`;
	if (!day) summary.textContent = `Mesa pra ${who}. Falta escolher o dia.`;
	else if (!time)
		summary.textContent = `Mesa pra ${who}, ${meal} de ${longDay.format(new Date(`${day}T00:00`))}. Falta o horário.`;
	else
		summary.textContent = `Mesa pra ${who}, ${longDay.format(new Date(`${day}T00:00`))}, às ${time}.`;
}

form?.addEventListener('change', (event) => {
	const input = event.target as HTMLInputElement;
	if (input.name === 'dia' || input.name === 'refeicao') buildTimes();
	if (error) error.textContent = '';
	update();
});

form?.addEventListener('submit', (event) => {
	event.preventDefault();
	const day = value('dia');
	const time = value('horario');
	const problem = !day ? 'Escolha o dia.' : !time ? 'Escolha o horário.' : '';
	if (problem) {
		if (error) error.textContent = problem;
		return;
	}
	if (!form.checkValidity()) {
		form.reportValidity();
		return;
	}
	toast(
		`Mesa reservada pra ${longDay.format(new Date(`${day}T00:00`))}, às ${time}! Cantina demonstrativa, então nada foi enviado.`,
		4500,
	);
	form.reset();
	buildTimes();
	update();
});

buildDays();
buildTimes();
update();

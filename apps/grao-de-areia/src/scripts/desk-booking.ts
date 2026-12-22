// The desk booking page: lists the next open days, marks some desks as taken on each day so the
// map looks like a real mezzanine, keeps the summary and total up to date and, on submit, shows a
// toast. Nothing is sent.
import { toast } from '@trindade/ui/scripts/toast';

const form = document.querySelector<HTMLFormElement>('[data-desk-booking]');
const daysBox = document.querySelector<HTMLElement>('[data-days]');
const dayLegend = document.querySelector<HTMLElement>('[data-day-legend]');
const desksHint = document.querySelector<HTMLElement>('[data-desks-hint]');
const summary = document.querySelector<HTMLElement>('[data-summary]');
const total = document.querySelector<HTMLElement>('[data-total]');
const error = document.querySelector<HTMLElement>('[data-booking-error]');
const deskInputs = [...document.querySelectorAll<HTMLInputElement>('input[name="mesa"]')];

const DAYS_SHOWN = 10;
/** Closed on Christmas and New Year's Day. */
const CLOSED = ['12-25', '01-01'];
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

/** Same answer for the same day and desk, so the map doesn't change on every visit. */
function isTaken(key: string): boolean {
	let hash = 7;
	for (const char of key) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
	return hash % 10 < 3;
}

function buildDays(): void {
	const cursor = new Date();
	cursor.setHours(0, 0, 0, 0);
	const labels: HTMLLabelElement[] = [];
	while (labels.length < DAYS_SHOWN) {
		if (!CLOSED.includes(isoDate(cursor).slice(5))) {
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

function checked(name: string): HTMLInputElement | null {
	return form?.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`) ?? null;
}

function showDesks(day: string): void {
	let free = 0;
	for (const input of deskInputs) {
		const taken = isTaken(`${day}-${input.value}`);
		input.disabled = taken;
		if (taken && input.checked) input.checked = false;
		input.setAttribute('aria-label', `Mesa ${input.value}${taken ? ', ocupada' : ''}`);
		if (!taken) free++;
	}
	if (desksHint)
		desksHint.textContent = `${free} mesas livres em ${longDay.format(new Date(`${day}T00:00`))}.`;
}

function update(): void {
	const pass = checked('plano');
	const day = checked('dia');
	const desk = checked('mesa');
	const daily = pass?.dataset['pass'] === 'day';
	if (dayLegend) dayLegend.textContent = daily ? 'Dia' : 'A partir de quando';
	if (total) total.textContent = pass?.dataset['price'] ?? '';
	if (!summary) return;
	const parts = [pass?.value ?? ''];
	if (day)
		parts.push(`${daily ? '' : 'a partir de '}${longDay.format(new Date(`${day.value}T00:00`))}`);
	if (desk) parts.push(`mesa ${desk.value}`);
	const missing = !day ? 'Falta escolher o dia.' : !desk ? 'Falta escolher a mesa.' : '';
	summary.textContent = `${parts.join(', ')}.${missing ? ` ${missing}` : ''}`;
}

form?.addEventListener('change', (event) => {
	const input = event.target as HTMLInputElement;
	if (input.name === 'dia') showDesks(input.value);
	if (error) error.textContent = '';
	update();
});

form?.addEventListener('submit', (event) => {
	event.preventDefault();
	const day = checked('dia');
	const desk = checked('mesa');
	const problem = !day ? 'Escolha o dia.' : !desk ? 'Escolha uma mesa livre.' : '';
	if (problem) {
		if (error) error.textContent = problem;
		return;
	}
	if (!form.checkValidity()) {
		form.reportValidity();
		return;
	}
	toast(`Mesa ${desk?.value} reservada! Este café é demonstrativo, então nada foi enviado.`, 4500);
	form.reset();
	for (const input of deskInputs) input.disabled = true;
	if (desksHint) desksHint.textContent = 'Escolha um dia pra ver as mesas livres.';
	update();
});

buildDays();
update();

// The booking page: builds the next open days and their times, marks some as taken so it looks like
// a real agenda, keeps the summary up to date and, on submit, shows a toast. Nothing is sent.
import { toast } from '@trindade/ui/scripts/toast';

const form = document.querySelector<HTMLFormElement>('[data-booking]');
const daysBox = document.querySelector<HTMLElement>('[data-days]');
const timesBox = document.querySelector<HTMLElement>('[data-times]');
const timesHint = document.querySelector<HTMLElement>('[data-times-hint]');
const summary = document.querySelector<HTMLElement>('[data-booking-summary]');
const error = document.querySelector<HTMLElement>('[data-booking-error]');

const DAYS_AHEAD = 10;
const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
const dayMonth = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });
const longDay = new Intl.DateTimeFormat('pt-BR', {
	weekday: 'long',
	day: 'numeric',
	month: 'long',
});

/** National holidays on fixed dates (MM-DD), when the clinic is closed. */
const HOLIDAYS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];

/** Opening hours from hours.json: weekdays 8h–19h, Saturday 8h–13h, closed on Sunday and holidays. */
function openTimes(date: Date): string[] {
	const day = date.getDay();
	const monthDay = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
	if (day === 0 || HOLIDAYS.includes(monthDay)) return [];
	const last = day === 6 ? 12.5 : 18.5;
	const times: string[] = [];
	for (let hour = 8; hour <= last; hour += 0.5) {
		times.push(`${String(Math.floor(hour)).padStart(2, '0')}:${hour % 1 ? '30' : '00'}`);
	}
	return times;
}

/** Same answer for the same day and time, so the agenda doesn't change on every visit. */
function isTaken(key: string): boolean {
	let hash = 0;
	for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
	return hash % 10 < 4;
}

function nextDays(): Date[] {
	const days: Date[] = [];
	const cursor = new Date();
	cursor.setHours(0, 0, 0, 0);
	while (days.length < DAYS_AHEAD) {
		if (openTimes(cursor).length) days.push(new Date(cursor));
		cursor.setDate(cursor.getDate() + 1);
	}
	return days;
}

function chip(name: string, value: string, label: string, small?: string): HTMLLabelElement {
	const wrapper = document.createElement('label');
	const input = document.createElement('input');
	input.type = 'radio';
	input.name = name;
	input.value = value;
	const span = document.createElement('span');
	span.textContent = label;
	if (small) {
		const note = document.createElement('small');
		note.textContent = small;
		span.append(note);
	}
	wrapper.append(input, span);
	return wrapper;
}

function selected(name: string): HTMLInputElement | null {
	return form?.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`) ?? null;
}

function showTimes(iso: string): void {
	if (!timesBox) return;
	const date = new Date(`${iso}T00:00`);
	const now = new Date();
	const times = openTimes(date).filter((time) => {
		const [h = 0, m = 0] = time.split(':').map(Number);
		const at = new Date(date);
		at.setHours(h, m);
		return at.getTime() > now.getTime() + 60 * 60 * 1000;
	});
	timesBox.replaceChildren(
		...times.map((time) => {
			const item = chip('time', time, time);
			const input = item.querySelector('input');
			if (input && isTaken(`${iso} ${time}`)) {
				input.disabled = true;
				input.setAttribute('aria-label', `${time}, ocupado`);
			}
			return item;
		}),
	);
	const free = timesBox.querySelectorAll('input:not(:disabled)').length;
	if (timesHint) {
		timesHint.textContent = free
			? `${free} horários livres em ${longDay.format(date)}.`
			: 'Nenhum horário livre nesse dia. Tente outro.';
	}
}

function updateSummary(): void {
	if (!summary) return;
	const treatment = selected('treatment')?.value ?? 'Avaliação geral';
	const day = selected('day');
	const time = selected('time');
	if (!day) summary.textContent = `${treatment}. Falta escolher o dia e o horário.`;
	else if (!time)
		summary.textContent = `${treatment}, ${longDay.format(new Date(`${day.value}T00:00`))}. Falta o horário.`;
	else
		summary.textContent = `${treatment}, ${longDay.format(new Date(`${day.value}T00:00`))}, às ${time.value}.`;
}

function buildDays(): void {
	daysBox?.replaceChildren(
		...nextDays().map((date) => {
			const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
			return chip('day', iso, weekday.format(date).replace('.', ''), dayMonth.format(date));
		}),
	);
}

// Coming from a treatment page (?tratamento=clareamento): start with it selected.
const fromPage = new URLSearchParams(location.search).get('tratamento');
if (fromPage) {
	const match = form?.querySelector<HTMLInputElement>(`input[data-slug="${CSS.escape(fromPage)}"]`);
	if (match) match.checked = true;
}

form?.addEventListener('change', (event) => {
	const input = event.target as HTMLInputElement;
	if (input.name === 'day') showTimes(input.value);
	if (error) error.textContent = '';
	updateSummary();
});

form?.addEventListener('submit', (event) => {
	event.preventDefault();
	const day = selected('day');
	const time = selected('time');
	const data = new FormData(form);
	const problem = !day
		? 'Escolha um dia.'
		: !time
			? 'Escolha um horário.'
			: !String(data.get('name') ?? '').trim()
				? 'Diga seu nome.'
				: !String(data.get('phone') ?? '').trim()
					? 'Deixe um WhatsApp pra gente confirmar.'
					: '';
	if (problem) {
		if (error) error.textContent = problem;
		return;
	}
	toast(
		`Pedido de avaliação: ${longDay.format(new Date(`${day?.value}T00:00`))}, às ${time?.value}. Clínica demonstrativa, então nada foi enviado.`,
		4500,
	);
	const treatment = selected('treatment');
	form.reset();
	if (treatment) treatment.checked = true;
	if (timesBox) timesBox.replaceChildren();
	if (timesHint) timesHint.textContent = 'Escolha um dia pra ver os horários.';
	updateSummary();
});

buildDays();
updateSummary();

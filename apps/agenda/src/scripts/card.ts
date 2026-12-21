// The appointment card beside the booking form: filled in as the visitor chooses, and stamped
// once the salon's system answers.
import { $ } from '@trindade/api-console/dom';

const stamp = $('[data-card-stamp]');
const fields = {
	day: $('[data-card-day]'),
	time: $('[data-card-time]'),
	service: $('[data-card-service]'),
	with: $('[data-card-with]'),
};

/** What the visitor has picked so far; a new pick clears the stamp. */
export function fill(picked: { day: string; time: string; service: string; with: string }): void {
	fields.day.textContent = picked.day || 'Escolha um dia';
	fields.time.textContent = picked.time || '—';
	fields.service.textContent = picked.service || '—';
	fields.with.textContent = picked.with || '—';
	stamp.hidden = true;
}

/** The stamp across the card: booked, or why not. */
export function stampCard(text: string, tone: 'ok' | 'error'): void {
	stamp.textContent = text;
	stamp.dataset.tone = tone;
	stamp.hidden = false;
}

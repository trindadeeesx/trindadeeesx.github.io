// The appointment card beside the booking form: filled in as the visitor chooses, stamped once
// the API answers, and turned over to show the request and the answer behind the stamp.
import type { ApiRequest, ApiResponse } from '@trindade/api-console/client';
import { $ } from '@trindade/api-console/dom';
import { hideSecrets, json } from '@trindade/api-console/format';

const card = $('[data-card]');
const front = $('[data-card-front]');
const back = $('[data-card-back]');
const flip = $<HTMLButtonElement>('[data-card-flip]');
const stamp = $('[data-card-stamp]');
const fields = {
	day: $('[data-card-day]'),
	time: $('[data-card-time]'),
	service: $('[data-card-service]'),
	with: $('[data-card-with]'),
};

function turn(side: 'front' | 'back'): void {
	card.dataset.side = side;
	front.inert = side === 'back';
	back.inert = side === 'front';
	flip.setAttribute('aria-pressed', String(side === 'back'));
	flip.textContent = side === 'back' ? 'Ver a frente do cartão' : 'Ver o verso do cartão';
}

/** What the visitor has picked so far; a new pick clears the stamp. */
export function fill(picked: { day: string; time: string; service: string; with: string }): void {
	fields.day.textContent = picked.day || 'Escolha um dia';
	fields.time.textContent = picked.time || '—';
	fields.service.textContent = picked.service || '—';
	fields.with.textContent = picked.with || '—';
	stamp.hidden = true;
	flip.hidden = true;
	turn('front');
}

/** The API's answer: a stamp on the front and the whole exchange on the back. */
export function answer(request: ApiRequest, response: ApiResponse, text: string): void {
	stamp.textContent = text;
	stamp.dataset.tone = response.status < 400 ? 'ok' : 'error';
	stamp.hidden = false;
	$('[data-card-request]').textContent =
		`${request.method} ${request.path}\nAuthorization: Bearer ${(request.token ?? '').slice(0, 16)}…\n\n${json(hideSecrets(request.body))}`;
	const location = response.headers.Location ? `\nLocation: ${response.headers.Location}` : '';
	$('[data-card-response-title]').textContent = `A resposta: ${String(response.status)}`;
	$('[data-card-response]').textContent =
		`HTTP ${String(response.status)}${location}\n\n${json(response.body)}`;
	flip.hidden = false;
}

// The request and answer scroll when long, so the keyboard can reach them too.
for (const pre of back.querySelectorAll('pre')) pre.tabIndex = 0;

flip.addEventListener('click', () => turn(card.dataset.side === 'back' ? 'front' : 'back'));

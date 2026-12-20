/**
 * Booking diagram: 30-minute slots every 15 minutes. A start that overlaps an existing booking
 * gets 409 SLOT_TAKEN, as the exclusion constraint does in the real API.
 */
import { format, logLine, reduceMotion, wait } from './demo-log';

interface Strings {
	you: string;
	post: string;
	same: string;
	created: string;
	taken: string;
}

const DURATION = 30;
const OPENS = 9 * 60;
const CLOSES = 12 * 60;

function setup(root: HTMLElement, slots: HTMLElement, log: HTMLElement) {
	const t = JSON.parse(root.dataset.strings ?? '{}') as Strings;
	let booked: number[] = [];

	const label = (minutes: number) =>
		`${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

	const render = () =>
		slots.querySelectorAll<HTMLButtonElement>('button').forEach((button) => {
			button.setAttribute('aria-pressed', String(booked.includes(Number(button.dataset.start))));
		});

	function book(who: string, start: number) {
		const conflict = booked.find((other) => Math.abs(other - start) < DURATION);
		if (conflict !== undefined) {
			logLine(
				log,
				format(t.taken, { who, a: label(conflict), b: label(conflict + DURATION) }),
				'err',
			);
			const button = slots.querySelector<HTMLElement>(`[data-start="${start}"]`);
			button?.classList.add('flash');
			setTimeout(() => button?.classList.remove('flash'), reduceMotion ? 0 : 500);
			return;
		}
		booked.push(start);
		logLine(log, format(t.created, { who, a: label(start), b: label(start + DURATION) }), 'ok');
		render();
	}

	for (let start = OPENS; start + DURATION <= CLOSES; start += 15) {
		const button = document.createElement('button');
		button.type = 'button';
		button.dataset.start = String(start);
		button.textContent = label(start);
		button.setAttribute('aria-pressed', 'false');
		button.addEventListener('click', () => {
			logLine(log, format(t.post, { who: t.you, t: label(start) }));
			book(t.you, start);
		});
		slots.append(button);
	}

	root.querySelector('[data-race]')?.addEventListener('click', async () => {
		const ten = 10 * 60;
		logLine(log, format(t.post, { who: 'Ana', t: label(ten) }));
		logLine(log, format(t.same, { who: 'Bruno', t: label(ten) }));
		await wait(750);
		book('Ana', ten);
		book('Bruno', ten);
	});

	root.querySelector('[data-reset]')?.addEventListener('click', () => {
		booked = [];
		log.replaceChildren();
		render();
	});
}

const root = document.querySelector<HTMLElement>('[data-booking-demo]');
const slots = root?.querySelector<HTMLElement>('[data-slots]');
const log = root?.querySelector<HTMLElement>('.log');
if (root && slots && log) setup(root, slots, log);

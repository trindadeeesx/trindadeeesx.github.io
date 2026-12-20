/** The fact sheet's numbers count up from zero the first time it comes into view. */
import { MOTION } from './motion';
import { gsap } from './scroll';

const sheet = document.querySelector<HTMLElement>('[data-fact-sheet]');

if (sheet) {
	gsap.matchMedia().add(MOTION, () => {
		const values = [...sheet.querySelectorAll<HTMLElement>('[data-count]')];
		const texts = values.map((value) => value.textContent ?? '');
		const writers: (() => void)[] = [];
		const timeline = gsap.timeline({
			scrollTrigger: { trigger: sheet, start: 'top 92%', once: true },
			// The real values stay in the page until the count starts (screen readers included).
			onStart: () => writers.forEach((write) => write()),
		});
		values.forEach((value, index) => {
			const text = texts[index] ?? '';
			const targets = [...text.matchAll(/\d+/g)].map((match) => Number(match[0]));
			const counters = targets.map(() => ({ n: 0 }));
			const write = () => {
				let next = 0;
				value.textContent = text.replace(/\d+/g, () =>
					String(Math.round(counters[next++]?.n ?? 0)),
				);
			};
			writers.push(write);
			timeline.to(
				counters,
				{ n: (i: number) => targets[i] ?? 0, duration: 1.5, ease: 'power2.out', onUpdate: write },
				0.15 + index * 0.1,
			);
		});
		return () => values.forEach((value, index) => (value.textContent = texts[index] ?? ''));
	});
}

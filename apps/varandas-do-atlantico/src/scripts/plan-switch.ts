/**
 * Switching plans: the area counts from the old size to the new one, the text comes in line by
 * line and the photo slides open. Runs after the tabs script has shown the new panel.
 */
import { gsap, MOTION } from './motion';

const section = document.querySelector<HTMLElement>('[data-tower-section]');
const tablist = section?.querySelector('[role="tablist"]');

function visiblePanel() {
	return section?.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])') ?? null;
}

function areaOf(panel: HTMLElement | null) {
	return Number(panel?.querySelector('[data-area]')?.textContent ?? 0);
}

if (section && tablist) {
	gsap.matchMedia().add(MOTION, () => {
		let current = visiblePanel();
		const observer = new MutationObserver(() => {
			const panel = visiblePanel();
			if (!panel || panel === current) return;
			const from = areaOf(current);
			current = panel;
			const area = panel.querySelector<HTMLElement>('[data-area]');
			const to = areaOf(panel);
			if (area) {
				const counter = { n: from };
				gsap.to(counter, {
					n: to,
					duration: 0.9,
					ease: 'power2.out',
					onUpdate: () => (area.textContent = String(Math.round(counter.n))),
				});
			}
			gsap.from(panel.querySelectorAll('h3, .where, li'), {
				y: 12,
				opacity: 0,
				duration: 0.5,
				stagger: 0.05,
				ease: 'power2.out',
			});
			gsap.fromTo(
				panel.querySelector('img'),
				{ clipPath: 'inset(0% 0% 0% 100%)' },
				{ clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.out' },
			);
		});
		observer.observe(tablist, { subtree: true, attributeFilter: ['aria-selected'] });
		return () => observer.disconnect();
	});
}

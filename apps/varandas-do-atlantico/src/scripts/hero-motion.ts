/**
 * The page's one orchestrated entrance: the headline rises line by line from behind a mask, then
 * the text and the button follow. The photo stays still on load (animating it cost too much on
 * phones); its drift on scroll (hero-drift.ts) loads with the first scroll.
 */
import { gsap, MOTION, SplitText, whenScrolled } from './motion';

const hero = document.querySelector<HTMLElement>('[data-hero]');
const title = hero?.querySelector('h1');

if (hero && title) {
	whenScrolled(() => import('./hero-drift'));
	gsap.matchMedia().add(MOTION, () => {
		gsap.from(hero.querySelectorAll('[data-hero-follow]'), {
			y: 18,
			opacity: 0,
			duration: 0.9,
			delay: 0.65,
			stagger: 0.12,
			ease: 'power3.out',
		});
		// autoSplit splits again when the web font arrives or the width changes, so lines stay true.
		const split = SplitText.create(title, {
			type: 'lines',
			mask: 'lines',
			autoSplit: true,
			onSplit: (self) =>
				gsap.from(self.lines, {
					yPercent: 110,
					duration: 1.2,
					delay: 0.15,
					stagger: 0.12,
					ease: 'power4.out',
				}),
		});
		return () => split.revert();
	});
}

/**
 * GSAP for the whole page, registered once. Every animation runs inside a matchMedia on MOTION, so
 * visitors who ask for reduced motion get the page as it is, and switching it on later undoes them.
 * Only the hero's entrance needs GSAP at load; scroll-driven motion comes in with whenScrolled.
 */
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

export const MOTION = '(prefers-reduced-motion: no-preference)';

/**
 * Loads scroll-driven motion at the visitor's first scroll, so ScrollTrigger and its setup cost
 * nothing on the first paint. A page restored mid-way (reload, link to a section) loads at once.
 */
export function whenScrolled(load: () => Promise<unknown>) {
	if (window.scrollY > 0) {
		void load();
		return;
	}
	window.addEventListener('scroll', () => void load(), { once: true, passive: true });
}

export { gsap, SplitText };

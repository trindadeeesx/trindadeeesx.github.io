/**
 * The page only turns into moving stages under this query, the same one the styles use. Everyone else
 * (reduced motion, no scripts, older browsers) gets plain sections, one after the other.
 */
export const MOTION = '(scripting: enabled) and (prefers-reduced-motion: no-preference)';

/**
 * Loads scroll-driven motion at the visitor's first scroll, so GSAP costs nothing on the first paint.
 * A page restored mid-way (reload, link to a section) loads it at once.
 */
export function whenScrolled(load: () => Promise<unknown>): void {
	if (window.scrollY > 0) {
		void load();
		return;
	}
	window.addEventListener('scroll', () => void load(), { once: true, passive: true });
}

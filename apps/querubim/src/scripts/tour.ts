/**
 * The first time a link jumps over the opening, scroll through it instead of skipping, so the
 * animation is seen. Any touch, wheel or key hands the scroll back to the person.
 */
import { gsap } from 'gsap';

export function setupTour(stage: HTMLElement) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	let done = false;

	document.addEventListener('click', (event) => {
		if (done || event.defaultPrevented || event.button !== 0) return;
		if (event.metaKey || event.ctrlKey || event.shiftKey || !stage.classList.contains('ready'))
			return;
		const link = event.target instanceof Element ? event.target.closest('a') : null;
		if (!link?.hash || link.pathname !== location.pathname) return;
		const target = document.getElementById(link.hash.slice(1));
		const end = stage.offsetTop + stage.offsetHeight - innerHeight;
		// Only from the very top of the page: further down, a plain jump is what is expected.
		if (!target || scrollY > stage.offsetTop + innerHeight * 0.3) return;
		const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
		const top = target.getBoundingClientRect().top + scrollY - margin;
		if (top < end) return;

		event.preventDefault();
		done = true;
		const at = { y: scrollY };
		const move = () => {
			window.scrollTo({ top: at.y, behavior: 'instant' });
		};
		const stop = new AbortController();
		const tour = gsap
			.timeline({
				onComplete: () => {
					stop.abort();
					history.pushState(null, '', link.hash);
					// Keyboard and screen readers continue from the section, not from the link.
					target.tabIndex = -1;
					target.focus({ preventScroll: true });
				},
			})
			.to(at, { y: end, duration: 4.5, ease: 'sine.inOut', onUpdate: move })
			.to(at, { y: top, duration: 0.8, ease: 'power2.out', onUpdate: move });
		for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
			window.addEventListener(
				type,
				() => {
					tour.kill();
					stop.abort();
				},
				{ passive: true, signal: stop.signal },
			);
		}
	});
}

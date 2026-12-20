/** Scrolling away from the hero, the photo drifts slower than the page. */
import { MOTION } from './motion';
import { gsap } from './scroll';

const hero = document.querySelector<HTMLElement>('[data-hero]');
const photo = hero?.querySelector('img');

if (hero && photo) {
	gsap.matchMedia().add(MOTION, () => {
		gsap.to(photo, {
			yPercent: 10,
			ease: 'none',
			scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
		});
	});
}

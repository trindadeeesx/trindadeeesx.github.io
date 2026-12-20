/**
 * Photos open like a curtain going up (data-reveal), with the picture settling from a slight zoom;
 * data-drift makes one drift against the scroll; the lines of data-draw lists draw themselves
 * from the left (the line is the item's ::after, scaled by --draw).
 */
import { MOTION } from './motion';
import { gsap } from './scroll';

gsap.matchMedia().add(MOTION, () => {
	for (const frame of gsap.utils.toArray<HTMLElement>('[data-reveal]')) {
		const timeline = gsap.timeline({
			scrollTrigger: { trigger: frame, start: 'top 82%', once: true },
			defaults: { duration: 1.4, ease: 'expo.out' },
		});
		timeline
			.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)' })
			.from(frame.querySelector('img'), { scale: 1.25 }, 0);
	}

	for (const item of gsap.utils.toArray<HTMLElement>('[data-drift]')) {
		gsap.fromTo(
			item,
			{ y: 40 },
			{
				y: -40,
				ease: 'none',
				scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true },
			},
		);
	}

	for (const list of gsap.utils.toArray<HTMLElement>('[data-draw]')) {
		gsap.fromTo(
			list.children,
			{ '--draw': 0 },
			{
				'--draw': 1,
				duration: 1.1,
				stagger: 0.08,
				ease: 'power3.inOut',
				scrollTrigger: { trigger: list, start: 'top 85%', once: true },
			},
		);
	}
});

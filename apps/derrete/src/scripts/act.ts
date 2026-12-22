/**
 * From the opening to the flavors. The four ice pops share one outline, so three of them wait hidden
 * right behind the one on display; the scroll sends each to its column while the colors rise.
 */
import { MOTION } from './motion';
import { gsap } from './scroll';

/** Pose in the opening: middle of the stage, whatever column the ice pop belongs to. */
function opening(pop: HTMLElement, stage: HTMLElement): { x: number; y: number } {
	const from = pop.closest('[data-column]')?.getBoundingClientRect();
	const to = stage.getBoundingClientRect();
	if (!from) return { x: 0, y: 0 };
	const middle = window.innerWidth <= 700 ? 0.4 : 0.5;
	return {
		x: to.left + to.width / 2 - (from.left + from.width / 2),
		y: to.top + to.height * middle - (from.top + from.height / 2),
	};
}

/** How small it gets to fit its column, with room for the name. */
function fit(pop: HTMLElement): number {
	const column = pop.closest<HTMLElement>('[data-column]');
	if (!column) return 1;
	const room = window.innerWidth <= 700 ? 0.68 : 0.72;
	return Math.min(
		(column.offsetHeight * room) / pop.offsetHeight,
		(column.offsetWidth * 0.62) / pop.offsetWidth,
	);
}

export function fly(stage: HTMLElement): void {
	gsap.matchMedia().add(MOTION, () => {
		const find = gsap.utils.selector(stage);
		const pops = find<HTMLElement>('[data-pop]');
		const timeline = gsap.timeline({
			defaults: { ease: 'none' },
			scrollTrigger: {
				trigger: stage.closest('[data-act]'),
				start: 'top top',
				end: 'bottom bottom',
				scrub: 0.4,
				invalidateOnRefresh: true,
			},
			onUpdate: () => {
				stage.toggleAttribute('data-open', timeline.progress() > 0.002);
				stage.toggleAttribute('data-apart', timeline.progress() > 0.2);
			},
		});

		timeline
			.fromTo(
				find('[data-info], .start, [data-picker]'),
				{ autoAlpha: 1 },
				{ autoAlpha: 0, duration: 0.08 },
				0,
			)
			.fromTo(
				find('[data-pieces]'),
				{ autoAlpha: 1, scale: 1 },
				{ autoAlpha: 0, scale: 1.12, duration: 0.14 },
				0,
			);
		pops.forEach((pop, index) => {
			timeline.fromTo(
				pop,
				{
					xPercent: -50,
					yPercent: -50,
					x: () => opening(pop, stage).x,
					y: () => opening(pop, stage).y,
					rotation: 13,
					scale: 1,
				},
				{
					x: 0,
					y: () =>
						(pop.closest<HTMLElement>('[data-column]')?.offsetHeight ?? 0) *
						(window.innerWidth <= 700 ? 0.005 : -0.03),
					rotation: index % 2 ? 5 : -5,
					scale: () => fit(pop),
					duration: 0.46,
					ease: 'power2.inOut',
				},
				0.05 + index * 0.05,
			);
		});
		timeline
			.fromTo(
				find('[data-panel]'),
				{ y: () => stage.offsetHeight },
				{ y: 0, duration: 0.36, ease: 'power2.inOut', stagger: 0.05 },
				0.08,
			)
			.fromTo(
				find('[data-label]'),
				{ autoAlpha: 0, y: 26 },
				{ autoAlpha: 1, y: 0, duration: 0.1, ease: 'power2.out', stagger: 0.04 },
				0.52,
			)
			// Holds the open columns for a while.
			.to({}, { duration: 0.24 });

		return () => {
			stage.removeAttribute('data-open');
			stage.removeAttribute('data-apart');
		};
	});
}

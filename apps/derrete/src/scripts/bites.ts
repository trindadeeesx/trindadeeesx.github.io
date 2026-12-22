// Three steps, one bite between each. The scroll only picks the step; the crunch plays on its own.
import { MOTION, whenScrolled } from './motion';
import { showPhoto } from './photos';

const stage = document.querySelector<HTMLElement>('[data-bites-stage]');

function crunch(root: HTMLElement): void {
	const jolt = root.querySelector<HTMLElement>('[data-bites-jolt]');
	for (const running of jolt?.getAnimations() ?? []) running.cancel();
	jolt?.animate(
		[
			{ transform: 'none' },
			{ transform: 'translate(-3%, 1.4%) rotate(-3.4deg)', offset: 0.22 },
			{ transform: 'translate(1%, -0.4%) rotate(1.2deg)', offset: 0.6 },
			{ transform: 'none' },
		],
		{ duration: 420, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
	);
	root.querySelectorAll<HTMLElement>('[data-chips] i').forEach((chip, index) => {
		const angle = -1.9 + index * 0.33;
		const far = 90 + ((index * 53) % 80);
		const x = Math.cos(angle) * far;
		const y = Math.sin(angle) * far;
		chip.animate(
			[
				{ opacity: 1, transform: 'none' },
				{
					opacity: 1,
					transform: `translate(${x}px, ${y}px) rotate(${index * 70}deg)`,
					easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)',
					offset: 0.42,
				},
				{
					opacity: 0,
					transform: `translate(${x * 1.5}px, ${y + 300}px) rotate(${index * 150}deg)`,
				},
			],
			{ duration: 820, easing: 'cubic-bezier(0.2, 0.8, 0.4, 1)' },
		);
	});
}

if (stage) {
	if (window.matchMedia(MOTION).matches) {
		whenScrolled(async () => {
			const { gsap, ScrollTrigger } = await import('./scroll');
			gsap.matchMedia().add(MOTION, () => {
				const act = stage.closest('[data-bites]');
				let step = 0;
				ScrollTrigger.create({
					trigger: act,
					start: 'top top',
					end: 'bottom bottom',
					onUpdate: ({ progress }) => {
						const next = Math.min(2, Math.floor(progress * 3));
						if (next === step) return;
						if (next > step) crunch(stage);
						step = next;
						stage.dataset['step'] = String(next);
						showPhoto(stage, next);
					},
				});
				gsap.fromTo(
					stage.querySelector('[data-bites-pop]'),
					{ y: () => window.innerHeight * 0.5, rotation: 16 },
					{
						y: 0,
						rotation: -7,
						ease: 'power1.out',
						scrollTrigger: { trigger: act, start: 'top 85%', end: 'top top', scrub: 0.4 },
					},
				);
				return () => showPhoto(stage, 1);
			});
		});
	} else {
		// All the text shows at once, next to a bitten ice pop.
		showPhoto(stage, 1);
	}
}

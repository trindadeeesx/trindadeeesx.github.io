// The melting, frame by frame. Going back up freezes the ice pop again.
import { MOTION, whenScrolled } from './motion';

const files = import.meta.glob<string>('../assets/melt/*.webp', {
	eager: true,
	query: '?url',
	import: 'default',
});
const frames = Object.keys(files)
	.sort()
	.map((path) => files[path] ?? '');
const SOLID = 1979;
const MELTED = 2040;
/** Redrawing the big letters is the expensive part, so the word melts in steps the eye can't tell. */
const STEP = 2.5;

const act = document.querySelector<HTMLElement>('[data-melt]');
if (act && window.matchMedia(MOTION).matches) {
	whenScrolled(async () => {
		const { gsap, ScrollTrigger } = await import('./scroll');
		gsap.matchMedia().add(MOTION, () => melt(act, gsap, ScrollTrigger));
	});
}

type Gsap = typeof import('./scroll').gsap;
type Trigger = typeof import('./scroll').ScrollTrigger;

function melt(root: HTMLElement, gsap: Gsap, ScrollTrigger: Trigger): () => void {
	const stage = root.querySelector<HTMLElement>('[data-melt-stage]');
	const canvas = root.querySelector<HTMLCanvasElement>('[data-melt-canvas]');
	const word = root.querySelector<HTMLElement>('[data-melt-word]');
	const context = canvas?.getContext('2d');
	const images: (ImageBitmap | undefined)[] = [];
	const state = { frame: 0, year: SOLID };
	let drawn = -1;
	let shown = 0;
	let asked = false;

	const draw = (): void => {
		if (!canvas || !context) return;
		// While the right frame is on its way, the closest one before it will do.
		let index = Math.round(state.frame);
		while (index > 0 && !images[index]) index--;
		const image = images[index];
		if (!image || index === drawn) return;
		drawn = index;
		context.clearRect(0, 0, canvas.width, canvas.height);
		context.drawImage(image, 0, 0, canvas.width, canvas.height);
		stage?.classList.add('is-drawn');
	};

	const soften = (): void => {
		const year = SOLID + Math.round((state.year - SOLID) / STEP) * STEP;
		if (!word || year === shown) return;
		shown = year;
		word.style.fontVariationSettings = `'YEAR' ${year}`;
	};

	/** Decoded ahead of time, so drawing a frame costs next to nothing. */
	const load = (): void => {
		if (asked) return;
		asked = true;
		frames.forEach((url, index) => {
			void fetch(url)
				.then((response) => response.blob())
				.then((blob) => createImageBitmap(blob))
				.then((image) => {
					images[index] = image;
					if (index <= Math.round(state.frame)) draw();
				})
				// The still photo stays on screen if a frame can't be loaded.
				.catch(() => undefined);
		});
	};

	// A screen and a half before it shows up.
	ScrollTrigger.create({ trigger: root, start: 'top 250%', once: true, onEnter: load });

	const timeline = gsap.timeline({
		defaults: { ease: 'none' },
		scrollTrigger: { trigger: root, start: 'top 15%', end: 'bottom bottom', scrub: 0.5 },
	});
	timeline
		.to(state, { frame: frames.length - 1, duration: 1, onUpdate: draw }, 0)
		.to(state, { year: MELTED, duration: 0.9, onUpdate: soften }, 0.1)
		.fromTo('[data-melt-stick]', { opacity: 0 }, { opacity: 0.85, duration: 0.12 }, 0.84);

	return () => {
		stage?.classList.remove('is-drawn');
		word?.style.removeProperty('font-variation-settings');
	};
}

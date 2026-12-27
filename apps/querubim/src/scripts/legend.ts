/**
 * The legend as one scroll: each scene holds still enough to be read, then
 * breaks into grains and settles as the next. Scrolling back does the same in reverse.
 */
import { createPainter, type Turn } from './paint';

const WIDTH = 640;
const HEIGHT = 800;
const FRAMES = 48;
/** Share of a scene's scroll spent holding, before it starts to turn. */
const HOLD = 0.62;

const load = async (source: string) => {
	const image = new Image();
	image.src = source;
	await image.decode();
	const canvas = document.createElement('canvas');
	canvas.width = WIDTH;
	canvas.height = HEIGHT;
	const scale = Math.max(WIDTH / image.naturalWidth, HEIGHT / image.naturalHeight);
	const width = image.naturalWidth * scale;
	const height = image.naturalHeight * scale;
	canvas
		.getContext('2d')
		?.drawImage(image, (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height);
	return canvas;
};

const start = () => {
	const story = document.querySelector<HTMLElement>('[data-story]');
	const canvas = story?.querySelector('canvas');
	if (!story || !canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	const paint = createPainter(canvas);
	if (!paint) return;

	const scenes = [...story.querySelectorAll<HTMLElement>('[data-scene]')];
	// The film is given twice the room, so the descent moves at the reader's pace.
	const weights = scenes.map((scene) => ('film' in scene.dataset ? 2.4 : 1));
	const total = weights.reduce((sum, weight) => sum + weight, 0);
	story.classList.add('live');
	story.style.height = `${String(total * 150 + 100)}svh`;

	const pictures = new Map<string, HTMLCanvasElement | 'loading'>();
	const want = (source: string) => {
		const found = pictures.get(source);
		if (found) return found === 'loading' ? undefined : found;
		pictures.set(source, 'loading');
		load(source)
			.then((picture) => {
				pictures.set(source, picture);
				schedule();
			})
			.catch(() => {
				pictures.delete(source);
			});
		return undefined;
	};

	const frame = (index: number) =>
		`${story.dataset.frames ?? ''}${String(index).padStart(2, '0')}.webp`;
	/** The picture a scene shows at a point of its own scroll, or the nearest one ready. */
	const pictureOf = (index: number, at: number) => {
		const scene = scenes[index];
		if (!scene) return undefined;
		if (!('film' in scene.dataset))
			return want(scene.querySelector('img')?.getAttribute('src') ?? '');
		const wanted = Math.round(Math.min(1, at / HOLD) * (FRAMES - 1));
		for (let ahead = 0; ahead < 6; ahead += 1) want(frame(Math.min(FRAMES - 1, wanted + ahead)));
		for (let back = wanted; back >= 0; back -= 1) {
			const ready = want(frame(back));
			if (ready) return ready;
		}
		return undefined;
	};

	const draw = () => {
		const travel = story.offsetHeight - innerHeight;
		const scrolled = Math.min(1, Math.max(0, -story.getBoundingClientRect().top / travel));
		let position = scrolled * total;
		let index = 0;
		while (index < scenes.length - 1 && position >= (weights[index] ?? 1)) {
			position -= weights[index] ?? 1;
			index += 1;
		}
		const at = Math.min(1, position / (weights[index] ?? 1));
		const last = index === scenes.length - 1;
		const turning = last ? 0 : Math.max(0, (at - HOLD) / (1 - HOLD));

		scenes.forEach((scene, other) => {
			let opacity = 0;
			if (other === index) opacity = 1 - Math.max(0, (turning - 0.15) / 0.3);
			else if (other === index + 1) opacity = Math.max(0, (turning - 0.6) / 0.35);
			scene.style.opacity = String(Math.min(1, Math.max(0, opacity)));
		});

		const before = pictureOf(index, at);
		const after = last ? undefined : pictureOf(index + 1, 0);
		if (!before) return;
		const scene = scenes[index];
		// A slow lean into each painting while it is being read; the film already moves.
		const zoom = scene && 'film' in scene.dataset ? 1 : 1 + 0.09 * Math.min(1, at / HOLD);
		paint(before, after ?? null, turning, (scene?.dataset.turn ?? 'rise') as Turn, zoom);
	};

	let queued = false;
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(() => {
			queued = false;
			draw();
		});
	};
	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule);
	canvas.addEventListener('webglcontextlost', () => {
		story.classList.remove('live');
		story.style.height = '';
		scenes.forEach((scene) => (scene.style.opacity = ''));
	});
	schedule();
};

start();

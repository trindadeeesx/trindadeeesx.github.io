/** "Monta o teu": pick graphic, width and wheels and turn the 3D board by dragging. */
import * as THREE from 'three';
import { createBoard } from './board';
import { addToCart } from './cart';
import { lite } from './device';
import { createStudio } from './studio';

const root = document.querySelector<HTMLElement>('[data-builder]');
const canvas = root?.querySelector('canvas');
const form = root?.querySelector('form');

if (root && canvas && form) start(root, canvas, form);

function start(root: HTMLElement, canvas: HTMLCanvasElement, form: HTMLFormElement) {
	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	// The 3D only starts when the section gets close, so it costs nothing on the way in.
	let studio: ReturnType<typeof createStudio> = null;
	let board: ReturnType<typeof createBoard> | null = null;

	const view = { spin: -0.35, tilt: -Math.PI / 2 + 0.25, width: 1 };
	const checked = (name: string) =>
		form.querySelector<HTMLInputElement>(`[name="${name}"]:checked`);

	const update = () => {
		const deck = checked('deck');
		const width = checked('width');
		const wheels = checked('wheels');
		if (!deck || !width || !wheels) return null;
		board?.setArt(deck.dataset.art ?? '', studio?.invalidate);
		board?.setWheels(wheels.dataset.color ?? '#c8ff3d');
		studio?.invalidate();
		view.width = Number(width.value) / 8;
		// Shape, a pair of trucks and the wheel set.
		const price = Number(deck.dataset.price) + 219 + Number(wheels.dataset.price);
		const total = root.querySelector('[data-total]');
		if (total) total.textContent = `R$ ${String(price)}`;
		return {
			name: `Skate ${deck.value}`,
			detail: `${width.value}, rodas ${wheels.value}`,
			price,
		};
	};
	form.addEventListener('change', update);
	form.addEventListener('submit', (event) => {
		event.preventDefault();
		const item = update();
		if (item) addToCart(item);
	});
	update();

	root.querySelectorAll<HTMLButtonElement>('[data-side]').forEach((button) => {
		button.addEventListener('click', () => {
			view.tilt = button.dataset.side === 'grip' ? Math.PI / 2 - 0.45 : -Math.PI / 2 + 0.25;
		});
	});

	let from: { x: number; spin: number } | null = null;
	canvas.addEventListener('pointerdown', (event) => {
		from = { x: event.clientX, spin: view.spin };
		canvas.setPointerCapture(event.pointerId);
	});
	canvas.addEventListener('pointermove', (event) => {
		if (from) view.spin = from.spin + (event.clientX - from.x) * 0.012;
	});
	for (const type of ['pointerup', 'pointercancel']) {
		canvas.addEventListener(type, () => (from = null));
	}

	const run = () => {
		studio = createStudio(canvas);
		if (!studio) return;
		const { camera, halfHeight } = studio;
		const skate = createBoard();
		board = skate;
		// Closer than the opening: here the board is the whole point of the canvas.
		camera.position.z = 14.5;
		skate.group.rotation.order = 'ZYX';
		studio.scene.add(skate.group);
		update();

		const now = { spin: view.spin, tilt: view.tilt, width: 1 };
		studio.animate((t) => {
			const ease = still ? 1 : lite ? 0.18 : 0.08;
			const moving =
				Math.abs(view.spin - now.spin) +
					Math.abs(view.tilt - now.tilt) +
					Math.abs(view.width - now.width) >
				0.002;
			now.spin = THREE.MathUtils.lerp(now.spin, view.spin, ease);
			now.tilt = THREE.MathUtils.lerp(now.tilt, view.tilt, ease);
			now.width = THREE.MathUtils.lerp(now.width, view.width, ease);
			const fit = Math.min(1, (halfHeight() * camera.aspect * 2) / 9);
			skate.group.scale.set(fit, fit, fit * now.width);
			skate.group.position.y = still || lite ? 0 : Math.sin(t * 1.2) * 0.1;
			skate.group.rotation.set(now.tilt, now.spin, 0.08);
			return !lite || moving;
		});
	};
	const near = new IntersectionObserver(
		([entry]) => {
			if (!entry?.isIntersecting) return;
			near.disconnect();
			run();
		},
		{ rootMargin: '600px' },
	);
	near.observe(root);
}

/**
 * The opening, all in one canvas: two painted riders over their boards, a portal of glitter into a
 * ruined cathedral where the big board flips, and the portal closing again on the way to the store.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createBoard } from './board';
import { lite } from './device';
import { loadTexture } from './load';
import { createPortal } from './portal';
import { setupTour } from './tour';

gsap.registerPlugin(ScrollTrigger);
// The address bar sliding away on phones must not rebuild the animation mid-scroll.
ScrollTrigger.config({ ignoreMobileResize: true });

const stage = document.querySelector<HTMLElement>('[data-stage]');
const canvas = stage?.querySelector('canvas');

const lerp = THREE.MathUtils.lerp;

/** Eased position of `value` between two points of the scroll. */
const span = (value: number, from: number, to: number) =>
	THREE.MathUtils.smootherstep(value, from, to);

function picture(map: THREE.Texture, shade = 1) {
	const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
	material.color.setScalar(shade);
	return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
}

/** One painted skateboard cut from a 4x4 sheet of frames; `show` picks the frame. */
function flipbook(sheet: THREE.Texture) {
	const map = sheet.clone();
	map.repeat.set(0.25, 0.25);
	const mesh = picture(map);
	const show = (frame: number) => {
		map.offset.set((frame % 4) / 4, 0.75 - Math.floor(frame / 4) / 4);
	};
	show(0);
	return { mesh, show };
}

/** The soft shadow a shoe leaves on the grip. */
function shadow() {
	const art = document.createElement('canvas');
	art.width = art.height = 64;
	const g = art.getContext('2d');
	if (g) {
		const fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
		fade.addColorStop(0, 'rgb(0 0 0 / 75%)');
		fade.addColorStop(1, 'rgb(0 0 0 / 0%)');
		g.fillStyle = fade;
		g.fillRect(0, 0, 64, 64);
	}
	return new THREE.CanvasTexture(art);
}

async function start(stage: HTMLElement, canvas: HTMLCanvasElement) {
	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	let renderer: THREE.WebGLRenderer;
	try {
		renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
	} catch {
		stage.classList.add('no-3d');
		return;
	}
	renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.5 : 2));
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const painting = new THREE.Scene();
	const cathedral = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
	camera.position.z = 19;
	/** Half of the visible height at the board's distance. */
	const halfHeight = () => camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
	const portal = createPortal(lite);

	// Two sizes of every texture: the second is for phones.
	const files = JSON.parse(stage.dataset.files ?? '{}') as Record<string, [string, string]>;
	// A phone may take the graphics context away: fall back to the still frame meanwhile.
	canvas.addEventListener('webglcontextlost', () => {
		console.error('Querubim: o aparelho derrubou o WebGL');
		stage.classList.remove('ready');
	});
	canvas.addEventListener('webglcontextrestored', () => {
		redraw();
	});

	const data = Object.fromEntries(
		Object.entries(files).map(([name, urls]) => [name, urls[lite ? 1 : 0]]),
	);
	const [skyMap, nightMap, leapMap, crouchMap, riderSheet, wordMap] = await Promise.all([
		loadTexture(data.sky ?? ''),
		loadTexture(data.night ?? ''),
		loadTexture(data.leap ?? ''),
		loadTexture(data.crouch ?? ''),
		loadTexture(data.riders ?? ''),
		loadTexture(data.word ?? ''),
	]);

	const sky = picture(skyMap, 0.55);
	const night = picture(nightMap, 0.6);
	const word = picture(wordMap);
	painting.add(sky, word);
	cathedral.add(night);

	// Each rider: where the two soles are inside the painting. The board is laid under them.
	const shade = shadow();
	const riders = (
		[
			{
				map: leapMap,
				first: 0,
				side: -1,
				soles: [
					[0.362, 0.752],
					[0.682, 0.858],
				],
			},
			{
				map: crouchMap,
				first: 8,
				side: 1,
				soles: [
					[0.31, 0.856],
					[0.69, 0.754],
				],
			},
		] as const
	).map((spec) => {
		const figure = picture(spec.map);
		const board = flipbook(riderSheet);
		const shadows = spec.soles.map(() => picture(shade));
		// Painted in this order: board, contact shadows, then the person standing on it.
		board.mesh.renderOrder = 1;
		for (const mark of shadows) mark.renderOrder = 2;
		figure.renderOrder = 3;
		painting.add(figure, board.mesh, ...shadows);
		return { ...spec, figure, board, shadows };
	});

	// The cathedral board is the real 3D one, so the scroll can turn it: it needs light.
	cathedral.environment = new THREE.PMREMGenerator(renderer).fromScene(
		new RoomEnvironment(),
		0.04,
	).texture;
	cathedral.environmentIntensity = 0.5;
	const key = new THREE.DirectionalLight('#ffe9cf', 1.8);
	key.position.set(-5, 6, 8);
	const rim = new THREE.DirectionalLight('#c8ff3d', 2.4);
	rim.position.set(8, 2, -3);
	const fill = new THREE.DirectionalLight('#7a2cf0', 3);
	fill.position.set(-8, -4, 2);
	const hero = createBoard('#c8ff3d');
	cathedral.add(key, rim, fill, hero.group);

	const state = { p: 0 };
	let dirty = true;
	const redraw = () => {
		dirty = true;
	};

	/** Places a plane or board by fractions of the screen, at a given depth. */
	const at = (object: THREE.Object3D, x: number, y: number, z: number) => {
		const half = (camera.position.z - z) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
		object.position.set((x - 0.5) * 2 * half * camera.aspect, (0.5 - y) * 2 * half, z);
		return { width: 2 * half * camera.aspect, height: 2 * half };
	};

	/** Fills the screen with a painting, cropping it like object-fit: cover. */
	const cover = (mesh: ReturnType<typeof picture>, z: number, zoom: number) => {
		const view = at(mesh, 0.5, 0.5, z);
		mesh.scale.set(view.width * zoom, view.height * zoom, 1);
		const map = mesh.material.map;
		if (!map) return;
		const image = map.image as { width: number; height: number };
		const ratio = camera.aspect / (image.width / image.height);
		map.repeat.set(Math.min(1, ratio), Math.min(1, 1 / ratio));
		map.offset.set((1 - map.repeat.x) / 2, (1 - map.repeat.y) / 2);
	};

	const pointer = new THREE.Vector2();
	const eased = new THREE.Vector2();

	/** Scene one: the riders. Time only moves the boards and the float. */
	const arrangeRiders = (p: number, t: number) => {
		const { width: screenW, height: screenH } = canvas.getBoundingClientRect();
		const tall = camera.aspect < 0.8;
		cover(sky, -6, 1 + p * 0.25);
		const wordW = tall ? 1.02 : 0.99;
		const wordH = (wordW * screenW * (460 / 2048)) / screenH;
		const view = at(word, 0.5, (tall ? 0.14 : 0.11) + wordH / 2 - p * 0.3, -3);
		word.scale.set(view.width * wordW, view.height * wordH, 1);

		const leave = span(p, 0.02, 0.36);
		for (const [i, rider] of riders.entries()) {
			const px = tall ? screenW * (i ? 0.66 : 0.68) : Math.min(screenW * 0.3, screenH * 0.64);
			const w = px / screenW;
			const h = px / 0.75 / screenH;
			const cx = (tall ? [0.2, 0.8][i] : [0.4, 0.78][i]) ?? 0.5;
			const cy = (tall ? [0.33, 0.54][i] : [0.52, 0.56][i]) ?? 0.5;
			const bob = still ? 0 : Math.sin(t * 0.9 + i * 2.4) * 0.012;
			const x = cx + rider.side * leave * 0.16 + eased.x * 0.012;
			const y = cy + bob - leave * (i ? -0.04 : 0.07) + eased.y * 0.012;

			// In the trick the feet leave the grip and the board drops and rolls under them.
			const cycle = ((t + i * 1.9) % 4.2) / 4.2;
			const loop = still ? 0 : span(cycle, 0, 0.22);
			const scrolled = still ? 0 : span(p, 0, 0.3);
			const air = Math.min(1, Math.sin(loop * Math.PI) + Math.sin(scrolled * Math.PI));
			const lift = air * 0.03;

			const size = at(rider.figure, x, y - lift, 0);
			rider.figure.scale.set(size.width * w, size.height * h, 1);

			// The line from one sole to the other, in world units.
			const [a, b] = rider.soles.map(([u, v]) => ({
				x: rider.figure.position.x + (u - 0.5) * rider.figure.scale.x,
				y: rider.figure.position.y - lift * size.height + (0.5 - v) * rider.figure.scale.y,
			})) as [{ x: number; y: number }, { x: number; y: number }];
			const lean = Math.atan2(b.y - a.y, b.x - a.x);
			const cell = Math.hypot(b.x - a.x, b.y - a.y) / 0.52;
			// The grip sits a little above the middle of its frame.
			const down = cell * 0.016 + lift * size.height;
			rider.board.mesh.position.set(
				(a.x + b.x) / 2 + Math.sin(lean) * down,
				(a.y + b.y) / 2 - Math.cos(lean) * down,
				0,
			);
			rider.board.mesh.scale.set(cell, cell, 1);
			rider.board.mesh.rotation.z = lean;
			// Eight painted frames make one turn of the board.
			rider.board.show(rider.first + (Math.round((loop + scrolled) * 8) % 8));

			for (const [n, mark] of rider.shadows.entries()) {
				const sole = n ? b : a;
				mark.position.set(sole.x, sole.y - cell * 0.006, 0);
				mark.scale.set(cell * 0.2, cell * 0.07, 1);
				mark.rotation.z = lean;
				mark.material.opacity = 1 - Math.min(1, air * 3);
			}
		}
	};

	/** Scene two: the big board, a kickflip and then a look at trucks and wheels. */
	const arrangeHero = (p: number, t: number) => {
		cover(night, -7, 1.18 - span(p, 0.14, 0.9) * 0.18);
		const flip = span(p, 0.2, 0.58);
		const level = span(p, 0.62, 0.8);
		const rz = lerp(lerp(Math.PI / 2 - 0.42, 0.16, flip), -0.1, level);
		const rx = lerp(-Math.PI / 2 + Math.PI * 2 * flip, Math.PI * 2 + 0.34, level);
		const ry = lerp(lerp(-0.3, -0.5, flip), 0.55, level);
		const half = halfHeight();
		// A level board is 8 units wide, so narrow screens shrink it as it lies down.
		const wide = Math.min(1, (half * camera.aspect * 2) / 9.6);
		const tall = Math.min(1, 0.55 + camera.aspect * 0.55);
		const lift = camera.aspect < 0.8 ? 0.1 : 0;
		hero.group.scale.setScalar(lerp(tall, wide, Math.abs(Math.cos(rz))) * lerp(0.9, 1.06, flip));
		hero.group.position.set(
			0,
			(lerp(lerp(0, 0.14, flip), 0.06, level) + lift) * half + Math.sin(t * 1.3) * 0.12,
			0,
		);
		hero.group.rotation.set(rx + Math.sin(t * 0.7) * 0.06 + eased.y * 0.35, ry + eased.x * 0.5, rz);
	};

	const draw = (t: number) => {
		const p = state.p;
		const open = THREE.MathUtils.clamp((p - 0.12) / 0.3, 0, 1);
		const close = THREE.MathUtils.clamp((p - 0.9) / 0.1, 0, 1);
		if (open < 1) arrangeRiders(p, t);
		if (open > 0) arrangeHero(p, t);
		if (open === 0) renderer.render(painting, camera);
		else if (open < 1) portal.render(renderer, camera, painting, cathedral, open);
		else if (close === 0) renderer.render(cathedral, camera);
		else portal.render(renderer, camera, null, cathedral, 1 - close);
	};

	const resize = () => {
		const { clientWidth: width, clientHeight: height } = canvas;
		if (!width || !height) return;
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		camera.updateProjectionMatrix();
		const buffer = renderer.getDrawingBufferSize(new THREE.Vector2());
		portal.resize(buffer.x, buffer.y);
		redraw();
	};
	new ResizeObserver(resize).observe(canvas);

	// The board needs its graphic before the first frame.
	await new Promise<void>((resolve) => {
		hero.setArt(data.art ?? '', resolve);
	});

	// Compile shaders and upload textures now, so the portal does not hitch when it first opens.
	resize();
	arrangeRiders(0, 0);
	arrangeHero(0.2, 0);
	portal.render(renderer, camera, painting, cathedral, 0.5);
	renderer.render(painting, camera);

	setupTour(stage);

	if (!still) {
		if (!lite) {
			window.addEventListener('pointermove', (event) => {
				pointer.set(event.clientX / innerWidth - 0.5, event.clientY / innerHeight - 0.5);
			});
		}
		// One timeline of length 1, scrubbed by the scroll: the scene and the captions together.
		gsap
			.timeline({
				scrollTrigger: {
					trigger: stage,
					start: 'top top',
					end: 'bottom bottom',
					scrub: lite ? 0.25 : 0.8,
				},
			})
			.to(state, { p: 1, duration: 1, ease: 'none' }, 0)
			.to('[data-scene="1"]', { autoAlpha: 0, y: -60, duration: 0.08 }, 0.08)
			.fromTo(
				'[data-scene="2"]',
				{ autoAlpha: 0, y: 60 },
				{ autoAlpha: 1, y: 0, duration: 0.07 },
				0.4,
			)
			.to('[data-scene="2"]', { autoAlpha: 0, duration: 0.05 }, 0.62)
			.fromTo(
				'[data-scene="3"]',
				{ autoAlpha: 0, y: 60 },
				{ autoAlpha: 1, y: 0, duration: 0.07 },
				0.75,
			)
			.to('[data-scene="3"]', { autoAlpha: 0, duration: 0.05 }, 0.91);
	}

	let visible = true;
	new IntersectionObserver(([entry]) => {
		visible = entry?.isIntersecting ?? true;
	}).observe(canvas);

	let drawnAt = -1;
	let drawnP = -1;
	renderer.setAnimationLoop((time) => {
		if (!visible) return;
		const seconds = still ? 0 : time / 1000;
		// Phones only draw on scroll, except for the riders, at half rate, while they are on screen.
		const idle = !still && state.p < 0.12 && seconds - drawnAt >= 1 / 31;
		if (lite && !dirty && !idle && state.p === drawnP) return;
		eased.lerp(pointer, 0.06);
		draw(lite && state.p >= 0.12 ? 0 : seconds);
		if (dirty) stage.classList.add('ready');
		dirty = false;
		drawnAt = seconds;
		drawnP = state.p;
	});
}

// Last, so everything above already exists.
if (stage && canvas) void start(stage, canvas);

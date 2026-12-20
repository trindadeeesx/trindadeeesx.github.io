/**
 * The 3D tower beside the floor plans. On the way in, a GSAP timeline scrubbed by the scroll (and
 * pinned on large screens) raises the podium out of the ground, drops the 18 floors one on top of
 * the other and roofs it, while the camera comes down from high over the sea. Choosing a plan turns
 * the camera to that side and switches the lights on in its units, floor after floor. Dragging
 * sideways turns the building.
 *
 * Loaded only when the section gets close (see tower.ts). The scene renders every frame only while
 * it is on screen and motion is allowed; otherwise it renders when something changes. Shadows are
 * redrawn only when the building moves.
 */
import {
	ACESFilmicToneMapping,
	DirectionalLight,
	Fog,
	HemisphereLight,
	PCFShadowMap,
	PerspectiveCamera,
	PMREMGenerator,
	Scene,
	Vector3,
	WebGLRenderer,
} from 'three';
import { gsap, ScrollTrigger } from '../scroll';
import { buildTower, FLOORS, PODIUM, STOREY, UNITS, type Side } from './building';
import { FOG, PALETTE } from './materials';
import { buildSky, buildSurroundings } from './surroundings';

export interface PlanUnits {
	id: string;
	floors: [number, number];
	side: Side | 'all';
}

export interface Tower {
	/** byVisitor: a tab click, which also finishes the build at once (not the first, automatic one). */
	select(planId: string, byVisitor?: boolean): void;
}

interface Options {
	canvas: HTMLCanvasElement;
	figure: HTMLElement;
	/** Pinned while the building goes up, on large screens. */
	stage: HTMLElement;
	hint: HTMLElement | null;
	plans: PlanUnits[];
	reduceMotion: boolean;
}

interface Pose {
	yaw: number;
	height: number;
	radius: number;
	lookY: number;
	lookZ: number;
}

/** High over the town, looking over the empty lot to the beach and the sea. */
const START: Pose = { yaw: Math.PI + 0.25, height: 150, radius: 200, lookY: 0, lookZ: 45 };
/** Facing the side of the chosen plan; the penthouses get a closer look at the top. */
const POSES: Record<Side | 'all', Pose> = {
	front: { yaw: 0.5, height: 26, radius: 122, lookY: 31, lookZ: 0 },
	back: { yaw: 2.1, height: 30, radius: 122, lookY: 31, lookZ: 0 },
	all: { yaw: 0.62, height: 80, radius: 84, lookY: 56, lookZ: 0 },
};

export function createTower({ canvas, figure, stage, hint, plans, reduceMotion }: Options): Tower {
	const small = window.matchMedia('(max-width: 700px)').matches;
	const renderer = new WebGLRenderer({
		canvas,
		antialias: true,
		powerPreference: 'high-performance',
	});
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.02;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = PCFShadowMap;
	renderer.shadowMap.autoUpdate = false;

	const scene = new Scene();
	scene.fog = new Fog(PALETTE.skyHorizon, FOG.near, FOG.far);
	const camera = new PerspectiveCamera(36, 1, 4, 3000);

	// Late afternoon: the sun low over the sea, from the left as you face the building.
	const sunDirection = new Vector3(-0.5, 0.58, 0.64).normalize();
	const sun = new DirectionalLight(PALETTE.sun, 4.2);
	sun.position.copy(sunDirection).multiplyScalar(220);
	sun.target.position.set(0, 20, 0);
	sun.castShadow = true;
	sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
	Object.assign(sun.shadow.camera, {
		left: -80,
		right: 80,
		top: 90,
		bottom: -60,
		near: 60,
		far: 420,
	});
	sun.shadow.camera.updateProjectionMatrix();
	sun.shadow.bias = -0.0004;
	sun.shadow.normalBias = 0.5;
	sun.shadow.radius = 3;
	scene.add(sun, sun.target, new HemisphereLight('#f1e6d6', '#cdb48c', 0.7));

	// The sky lights the reflections in the glass too.
	const environment = new Scene();
	environment.add(buildSky(sunDirection, 50, true));
	const pmrem = new PMREMGenerator(renderer);
	scene.environment = pmrem.fromScene(environment, 0.02).texture;
	scene.environmentIntensity = 0.45;
	pmrem.dispose();

	const seaTime = { value: 0 };
	const building = buildTower();
	scene.add(buildSky(sunDirection), buildSurroundings(sunDirection, seaTime), building.all);

	// Camera: an intro blend from START to the chosen pose, plus whatever the visitor dragged.
	const intro = { t: reduceMotion ? 1 : 0 };
	const view: Pose = { ...POSES.front };
	const drag = { yaw: 0, lift: 0 };
	function placeCamera() {
		const t = intro.t;
		const yaw = gsap.utils.interpolate(START.yaw, view.yaw + drag.yaw, t);
		const radius = gsap.utils.interpolate(START.radius, view.radius, t);
		// Seen from the side, the neighbouring towers stand in the way: rise over them.
		const overNeighbours = 52 * Math.abs(Math.sin(yaw)) ** 8;
		const height = Math.max(view.height + drag.lift, overNeighbours, 5);
		camera.position.set(
			Math.sin(yaw) * radius,
			gsap.utils.interpolate(START.height, height, t),
			Math.cos(yaw) * radius,
		);
		camera.lookAt(
			0,
			gsap.utils.interpolate(START.lookY, view.lookY, t),
			gsap.utils.interpolate(START.lookZ, view.lookZ, t),
		);
	}

	let shadowsDirty = true;
	let looping = false;
	let scheduled = false;
	const startedAt = performance.now();
	function frame() {
		scheduled = false;
		if (!reduceMotion) seaTime.value = (performance.now() - startedAt) / 1000;
		placeCamera();
		if (shadowsDirty) {
			renderer.shadowMap.needsUpdate = true;
			shadowsDirty = false;
		}
		renderer.render(scene, camera);
	}
	function invalidate() {
		if (looping || scheduled) return;
		scheduled = true;
		requestAnimationFrame(frame);
	}

	function resize() {
		const { clientWidth: width, clientHeight: height } = canvas;
		if (!width || !height) return;
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		camera.zoom = Math.min(1, camera.aspect / 0.72);
		camera.updateProjectionMatrix();
		invalidate();
	}
	new ResizeObserver(resize).observe(canvas);

	new IntersectionObserver(([entry]) => {
		looping = !!entry?.isIntersecting && !reduceMotion;
		renderer.setAnimationLoop(looping ? frame : null);
		if (!looping) invalidate();
	}).observe(canvas);

	// The build: podium out of the ground, then each floor dropping onto the one below, then the roof.
	const { podium, floors, roof } = building;
	for (const { group } of floors) group.visible = false;
	roof.visible = false;
	const build = gsap.timeline({
		paused: true,
		onUpdate: () => {
			shadowsDirty = true;
			invalidate();
		},
	});
	build.from(podium.position, { y: -PODIUM - 0.5, duration: 1.3, ease: 'power3.out' }, 0);
	floors.forEach(({ group }, floor) => {
		const at = 0.9 + floor * 0.26;
		build.set(group, { visible: true }, at);
		build.from(group.position, { y: `+=${STOREY * 6}`, duration: 0.85, ease: 'power3.out' }, at);
	});
	const roofAt = 0.9 + FLOORS * 0.26;
	build.set(roof, { visible: true }, roofAt);
	build.from(roof.position, { y: `+=${STOREY * 6}`, duration: 0.9, ease: 'power3.out' }, roofAt);
	build.fromTo(intro, { t: 0 }, { t: 1, duration: roofAt + 0.9, ease: 'power2.inOut' }, 0);
	if (hint) build.fromTo(hint, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, '>-0.2');

	// The build plays once. Scrolling drives it forwards only (scrolling back up to a tab never takes
	// the building apart), and once it stands the pin lets go without moving anything on screen.
	let built = reduceMotion;
	let trigger: ScrollTrigger | undefined;
	function finishBuild(duration: number) {
		if (built) return;
		built = true;
		gsap.to(build, { progress: 1, duration, ease: 'power2.out', overwrite: true });
		const done = trigger;
		trigger = undefined;
		if (!done) return;
		const { start, end, pin } = done;
		const scrolled = window.scrollY;
		done.kill(true);
		if (!pin) return;
		// Without the pin the page is (end - start) shorter: keep what's on screen where it is. After the
		// refresh, which would otherwise put the old scroll position back.
		ScrollTrigger.refresh();
		window.scrollTo({
			top: scrolled - gsap.utils.clamp(0, end - start, scrolled - start),
			behavior: 'instant',
		});
	}
	if (reduceMotion) {
		build.progress(1);
	} else {
		// If the visitor already scrolled past (a jump to a later section), don't pin behind their back.
		const alreadyPast = stage.getBoundingClientRect().bottom < 0;
		const media = gsap.matchMedia();
		const follow = (self: ScrollTrigger) => {
			if (built || self.progress <= build.progress()) return;
			if (self.progress > 0.995) finishBuild(0.6);
			else gsap.to(build, { progress: self.progress, duration: 0.8, overwrite: true });
		};
		media.add('(min-width: 901px)', () => {
			trigger = ScrollTrigger.create({
				trigger: stage,
				start: () => (stage.offsetHeight < window.innerHeight * 0.9 ? 'center center' : 'top 90px'),
				end: '+=90%',
				pin: !alreadyPast && !built,
				onUpdate: follow,
			});
		});
		media.add('(max-width: 900px)', () => {
			trigger = ScrollTrigger.create({
				trigger: figure,
				start: 'top 85%',
				end: 'bottom 60%',
				onUpdate: follow,
			});
		});
		// The pin adds scroll length above sections whose triggers already exist: recompute in page order.
		ScrollTrigger.sort();
		ScrollTrigger.refresh();
	}

	// Dragging sideways turns the building all the way round; with a mouse, dragging up and down
	// raises and lowers the camera. On touch screens vertical swipes keep scrolling the page.
	const target = { yaw: 0, lift: 0 };
	const ease = { duration: reduceMotion ? 0.01 : 0.9, ease: 'power3.out', onUpdate: invalidate };
	const toYaw = gsap.quickTo(drag, 'yaw', ease);
	const toLift = gsap.quickTo(drag, 'lift', ease);
	let pointer: {
		id: number;
		x: number;
		y: number;
		yaw: number;
		lift: number;
		touch: boolean;
	} | null = null;
	canvas.addEventListener('pointerdown', (event) => {
		pointer = {
			id: event.pointerId,
			x: event.clientX,
			y: event.clientY,
			...target,
			touch: event.pointerType === 'touch',
		};
		canvas.setPointerCapture(event.pointerId);
		finishBuild(1.2);
	});
	canvas.addEventListener('pointermove', (event) => {
		if (pointer?.id !== event.pointerId) return;
		target.yaw = pointer.yaw + (event.clientX - pointer.x) * 0.008;
		toYaw(target.yaw);
		if (pointer.touch) return;
		target.lift = gsap.utils.clamp(-22, 110, pointer.lift + (event.clientY - pointer.y) * 0.3);
		toLift(target.lift);
	});
	const release = () => (pointer = null);
	canvas.addEventListener('pointerup', release);
	canvas.addEventListener('pointercancel', release);

	// Lights: one value per unit, floor by floor, written into each floor's glass.
	const lights = floors.flatMap((floor, level) =>
		UNITS.map((unit, index) => ({ v: 0, floor, index, level, side: unit.side })),
	);
	function writeLights() {
		for (const light of lights) light.floor.glow.setX(light.index, light.v);
		for (const { glow } of floors) glow.needsUpdate = true;
		invalidate();
	}

	invalidate();
	return {
		select(planId, byVisitor = true) {
			const plan = plans.find(({ id }) => id === planId);
			if (!plan) return;
			const lit = (light: (typeof lights)[number]) =>
				light.level + 1 >= plan.floors[0] &&
				light.level + 1 <= plan.floors[1] &&
				(plan.side === 'all' || plan.side === light.side);
			gsap.killTweensOf(lights);
			gsap.to(
				lights.filter((light) => !lit(light)),
				{ v: 0, duration: reduceMotion ? 0 : 0.35, onUpdate: writeLights, onComplete: writeLights },
			);
			// The lights come on from the lowest floor up.
			gsap.to(lights.filter(lit), {
				v: 1,
				duration: reduceMotion ? 0 : 0.45,
				delay: reduceMotion ? 0 : 0.3,
				ease: 'power2.out',
				stagger: reduceMotion ? 0 : 0.028,
				onUpdate: writeLights,
				onComplete: writeLights,
			});
			gsap.to(view, {
				...POSES[plan.side],
				duration: reduceMotion ? 0 : 1.6,
				ease: 'power3.inOut',
				overwrite: true,
				onUpdate: invalidate,
			});
			if (byVisitor) finishBuild(1.2);
			// Back to the plan's view the short way round, however many turns were dragged.
			const turned = gsap.utils.wrap(-Math.PI, Math.PI, drag.yaw);
			target.yaw = 0;
			target.lift = 0;
			toYaw(0, turned);
			toLift(0);
		},
	};
}

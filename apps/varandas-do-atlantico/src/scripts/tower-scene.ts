/**
 * The building in 3D: 18 floors of glass units with white balcony bands, a sand strip and the sea.
 * Scrolling into the floor plans raises the floors one by one while the camera comes down from
 * above to face the sea; choosing a plan lights its units in turquoise.
 *
 * Loaded only when the section gets close (see tower.ts), so Three.js and GSAP never weigh on the
 * first paint. Every unit, balcony and slab is one InstancedMesh, and the scene only renders when
 * something changed, plus the sea's slow swell while the tower is on screen.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
	BoxGeometry,
	Color,
	DirectionalLight,
	Fog,
	HemisphereLight,
	InstancedMesh,
	Mesh,
	MeshStandardMaterial,
	Object3D,
	PerspectiveCamera,
	PlaneGeometry,
	Scene,
	ShaderMaterial,
	WebGLRenderer,
} from 'three';

gsap.registerPlugin(ScrollTrigger);

export interface PlanUnits {
	id: string;
	floors: [number, number];
	side: 'front' | 'back' | 'all';
}

export interface Tower {
	select(planId: string): void;
}

const FLOORS = 18;
const FLOOR_HEIGHT = 0.9;
const PODIUM_HEIGHT = 1.1;
/** Four units per floor: two facing the sea (+z), two at the back. */
const UNITS = [
	{ x: -1.45, z: 0.95, side: 'front' },
	{ x: 1.45, z: 0.95, side: 'front' },
	{ x: -1.45, z: -0.95, side: 'back' },
	{ x: 1.45, z: -0.95, side: 'back' },
] as const;

const COLORS = {
	sky: '#f3efe8',
	glass: '#2b4a54',
	lit: '#4fc3d1',
	concrete: '#f4f0e8',
	sand: '#e9dcc4',
	seaDeep: '#13505c',
	seaShallow: '#5fc6cf',
};

const seaShader = {
	vertexShader: /* glsl */ `
		uniform float uTime;
		varying float vDepth;
		varying float vSwell;
		void main() {
			vec3 p = position;
			float swell = sin(p.x * 0.35 + uTime * 0.8) * 0.12 + sin(p.y * 0.5 - uTime * 0.6) * 0.08;
			p.z += swell;
			vSwell = swell;
			vDepth = clamp(-p.y / 40.0 + 0.5, 0.0, 1.0);
			gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
		}
	`,
	fragmentShader: /* glsl */ `
		uniform vec3 uDeep;
		uniform vec3 uShallow;
		uniform vec3 uFog;
		varying float vDepth;
		varying float vSwell;
		void main() {
			vec3 water = mix(uShallow, uDeep, smoothstep(0.35, 1.0, vDepth));
			water += vSwell * 0.35;
			// Fade into the sky colour towards the horizon, like the scene fog.
			gl_FragColor = vec4(mix(water, uFog, smoothstep(0.75, 1.0, vDepth)), 1.0);
			#include <colorspace_fragment>
		}
	`,
};

export function createTower(
	canvas: HTMLCanvasElement,
	trigger: HTMLElement,
	plans: PlanUnits[],
	reduceMotion: boolean,
): Tower {
	const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
	renderer.setClearColor(COLORS.sky);

	const scene = new Scene();
	scene.fog = new Fog(COLORS.sky, 30, 70);
	const camera = new PerspectiveCamera(40, 1, 0.5, 120);

	scene.add(new HemisphereLight('#fff6e8', '#c9b79c', 2.2));
	const sun = new DirectionalLight('#fff1dc', 2.4);
	sun.position.set(8, 14, 12);
	scene.add(sun);

	const concrete = new MeshStandardMaterial({ color: COLORS.concrete, roughness: 0.7 });
	const glass = new MeshStandardMaterial({ roughness: 0.25, metalness: 0.1 });

	// Ground: sand up to the shoreline at z = 3.5, the sea from there on. They never overlap, so the
	// swell can't poke through the sand.
	const sand = new Mesh(
		new PlaneGeometry(140, 73.5),
		new MeshStandardMaterial({ color: COLORS.sand, roughness: 1 }),
	);
	sand.rotation.x = -Math.PI / 2;
	sand.position.z = 3.5 - 73.5 / 2;
	scene.add(sand);

	const seaTime = { value: 0 };
	const seaMaterial = new ShaderMaterial({
		...seaShader,
		uniforms: {
			uTime: seaTime,
			uDeep: { value: new Color(COLORS.seaDeep) },
			uShallow: { value: new Color(COLORS.seaShallow) },
			uFog: { value: new Color(COLORS.sky) },
		},
	});
	const sea = new Mesh(new PlaneGeometry(140, 50, 70, 25), seaMaterial);
	sea.rotation.x = -Math.PI / 2;
	sea.position.set(0, 0.05, 28.5);
	scene.add(sea);

	// Ground floor with the leisure area.
	const podium = new Mesh(new BoxGeometry(6.8, PODIUM_HEIGHT, 4.8), concrete);
	podium.position.y = PODIUM_HEIGHT / 2;
	scene.add(podium);

	// Geometries grow from their base, so scaling y raises a floor from the slab up.
	const unitGeometry = new BoxGeometry(2.8, FLOOR_HEIGHT - 0.12, 1.8).translate(
		0,
		(FLOOR_HEIGHT - 0.12) / 2 + 0.06,
		0,
	);
	const balconyGeometry = new BoxGeometry(2.5, 0.07, 0.55).translate(0, 0.035, 0);
	const slabGeometry = new BoxGeometry(6.1, 0.07, 3.95).translate(0, 0.035, 0);

	const unitCount = FLOORS * UNITS.length;
	const units = new InstancedMesh(unitGeometry, glass, unitCount);
	const balconies = new InstancedMesh(balconyGeometry, concrete, unitCount);
	const slabs = new InstancedMesh(slabGeometry, concrete, FLOORS + 1);
	scene.add(units, balconies, slabs);

	// Roof with the penthouses' private pools.
	const roofY = PODIUM_HEIGHT + FLOORS * FLOOR_HEIGHT;
	const pools = new Mesh(
		new BoxGeometry(4.6, 0.09, 0.8),
		new MeshStandardMaterial({ color: COLORS.seaShallow, roughness: 0.15 }),
	);
	pools.position.set(0, roofY + 0.1, 1.2);
	scene.add(pools);

	const placement = new Object3D();
	const glassColor = new Color(COLORS.glass);
	const litColor = new Color(COLORS.lit);
	const mixed = new Color();
	/** 0 = plain glass, 1 = lit, per unit; tweened between plan choices. */
	const glow = new Float32Array(unitCount);
	const target = new Float32Array(unitCount);

	/** Where the camera ends up: facing the sea for front units and penthouses, round the back for back units. */
	const YAW = { front: 0.55, all: 0.55, back: 2.6 };
	const view = { yaw: YAW.front };

	function layout(progress: number) {
		for (let floor = 0; floor < FLOORS; floor++) {
			// Floors rise one after another; each takes a short slice of the scroll.
			const grow = gsap.utils.clamp(0, 1, progress * (FLOORS + 4) - floor);
			const y = PODIUM_HEIGHT + floor * FLOOR_HEIGHT;
			const scale = Math.max(grow, 0.0001);
			// A floor that has not started rising is hidden whole, not left as a flat plate on top.
			const width = grow > 0 ? 1 : 0.0001;
			UNITS.forEach((unit, index) => {
				const i = floor * UNITS.length + index;
				placement.position.set(unit.x, y, unit.z);
				placement.scale.set(width, scale, width);
				placement.updateMatrix();
				units.setMatrixAt(i, placement.matrix);
				placement.position.set(unit.x, y, unit.z + Math.sign(unit.z) * (0.9 + 0.27));
				placement.scale.set(width, scale, scale);
				placement.updateMatrix();
				balconies.setMatrixAt(i, placement.matrix);
			});
			placement.position.set(0, y, 0);
			placement.scale.set(width, scale, width);
			placement.updateMatrix();
			slabs.setMatrixAt(floor, placement.matrix);
		}
		const roof = gsap.utils.clamp(0, 1, progress * (FLOORS + 4) - FLOORS);
		placement.position.set(0, roofY, 0);
		placement.scale.set(roof > 0 ? 1 : 0.0001, Math.max(roof, 0.0001), roof > 0 ? 1 : 0.0001);
		placement.updateMatrix();
		slabs.setMatrixAt(FLOORS, placement.matrix);
		pools.visible = roof > 0;
		pools.scale.set(Math.max(roof, 0.0001), 1, 1);
		units.instanceMatrix.needsUpdate = true;
		balconies.instanceMatrix.needsUpdate = true;
		slabs.instanceMatrix.needsUpdate = true;

		// The camera comes down from above the back corner and settles facing the side of the chosen
		// plan, looking slightly down so the sea fills the foreground.
		const angle = gsap.utils.interpolate(-0.8, view.yaw, progress);
		const radius = gsap.utils.interpolate(32, 31, progress);
		camera.position.set(
			Math.sin(angle) * radius,
			gsap.utils.interpolate(32, 17, progress),
			Math.cos(angle) * radius,
		);
		camera.lookAt(0, gsap.utils.interpolate(4, 7.5, progress), 0);
	}

	function paint() {
		for (let i = 0; i < unitCount; i++) {
			units.setColorAt(i, mixed.copy(glassColor).lerp(litColor, glow[i] ?? 0));
		}
		if (units.instanceColor) units.instanceColor.needsUpdate = true;
	}

	let pending = false;
	function render() {
		pending = false;
		renderer.render(scene, camera);
	}
	function requestRender() {
		if (!pending) {
			pending = true;
			requestAnimationFrame(render);
		}
	}

	function resize() {
		const { clientWidth: width, clientHeight: height } = canvas;
		if (!width || !height) return;
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		// Narrow screens pull the camera back so the whole tower fits.
		camera.zoom = Math.min(1, camera.aspect / 0.85);
		camera.updateProjectionMatrix();
		requestRender();
	}
	new ResizeObserver(resize).observe(canvas);

	// The sea moves only while the tower is on screen, and never with reduced motion.
	if (!reduceMotion) {
		const start = performance.now();
		new IntersectionObserver(([entry]) => {
			renderer.setAnimationLoop(
				entry?.isIntersecting
					? () => {
							seaTime.value = (performance.now() - start) / 1000;
							render();
						}
					: null,
			);
		}).observe(canvas);
	}

	const state = { progress: reduceMotion ? 1 : 0 };
	layout(state.progress);
	paint();
	resize();
	if (!reduceMotion) {
		gsap.to(state, {
			progress: 1,
			ease: 'none',
			scrollTrigger: { trigger, start: 'top 85%', end: 'center 45%', scrub: 0.8 },
			onUpdate: () => {
				layout(state.progress);
				requestRender();
			},
		});
	}

	const fade = { t: 1 };
	const redraw = () => {
		layout(state.progress);
		requestRender();
	};
	return {
		select(planId) {
			const plan = plans.find(({ id }) => id === planId);
			for (let floor = 0; floor < FLOORS; floor++) {
				UNITS.forEach((unit, index) => {
					const lit =
						!!plan &&
						floor + 1 >= plan.floors[0] &&
						floor + 1 <= plan.floors[1] &&
						(plan.side === 'all' || plan.side === unit.side);
					target[floor * UNITS.length + index] = lit ? 1 : 0;
				});
			}
			gsap.to(view, {
				yaw: YAW[plan?.side ?? 'front'],
				duration: reduceMotion ? 0 : 1.2,
				ease: 'power2.inOut',
				overwrite: true,
				onUpdate: redraw,
			});
			const from = Float32Array.from(glow);
			gsap.killTweensOf(fade);
			fade.t = 0;
			gsap.to(fade, {
				t: 1,
				duration: reduceMotion ? 0 : 0.6,
				ease: 'power2.out',
				onUpdate: () => {
					for (let i = 0; i < unitCount; i++) {
						glow[i] = gsap.utils.interpolate(from[i] ?? 0, target[i] ?? 0, fade.t);
					}
					paint();
					requestRender();
				},
			});
		},
	};
}

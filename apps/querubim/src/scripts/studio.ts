/** Renderer, lights and camera shared by the opening and the builder. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { lite } from './device';

export function createStudio(canvas: HTMLCanvasElement) {
	let renderer: THREE.WebGLRenderer;
	try {
		renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
	} catch {
		return null;
	}
	renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.5 : 2));
	renderer.toneMapping = THREE.ACESFilmicToneMapping;

	const scene = new THREE.Scene();
	const pmrem = new THREE.PMREMGenerator(renderer);
	scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
	scene.environmentIntensity = 0.5;

	const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
	camera.position.z = 19;

	const key = new THREE.DirectionalLight('#ffe9cf', 1.8);
	key.position.set(-5, 6, 8);
	const rim = new THREE.DirectionalLight('#c8ff3d', 2.4);
	rim.position.set(8, 2, -3);
	const fill = new THREE.DirectionalLight('#7a2cf0', 3);
	fill.position.set(-8, -4, 2);
	scene.add(key, rim, fill);

	let dirty = true;
	const invalidate = () => {
		dirty = true;
	};

	const resize = () => {
		const { clientWidth: w, clientHeight: h } = canvas;
		if (!w || !h) return;
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
		invalidate();
	};
	new ResizeObserver(resize).observe(canvas);
	resize();

	/** Half of the visible height at the board's distance. */
	const halfHeight = () => camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

	/**
	 * Runs the frame only while the canvas is on screen. A frame that returns false says nothing
	 * moved, so nothing is drawn again.
	 */
	const animate = (frame: (seconds: number) => boolean) => {
		let visible = true;
		new IntersectionObserver(([entry]) => {
			visible = entry?.isIntersecting ?? true;
		}).observe(canvas);
		renderer.setAnimationLoop((time) => {
			if (!visible) return;
			const moved = frame(time / 1000);
			if (!moved && !dirty) return;
			dirty = false;
			renderer.render(scene, camera);
		});
	};

	return { renderer, scene, camera, halfHeight, animate, invalidate };
}

/**
 * A skateboard built from code: a deck with concave and kicktails, griptape, plywood rim, trucks,
 * wheels, bearings and screws. It lies along X with the griptape up and the graphic down.
 */
import * as THREE from 'three';
import { lite } from './device';
import { loadTexture } from './load';

const length = 8;
const half = 1.05;
const thickness = 0.11;
const flat = 2.75; // where the kicktails start

const halfWidth = (x: number) => {
	const end = length / 2 - half * 1.15;
	const past = Math.max(0, Math.abs(x) - end) / (half * 1.15);
	return half * Math.max(0.001, 1 - past ** 2.4) ** 0.5;
};

const height = (x: number, z: number) => {
	const kick = Math.max(0, Math.abs(x) - flat);
	return 0.16 * (z / half) ** 2 + (kick ** 2 / (kick + 0.35)) * 0.42;
};

/** One face of the deck as a grid that follows the outline. */
function face(offset: number, flip: boolean) {
	const nx = 160;
	const nz = 32;
	const position: number[] = [];
	const uv: number[] = [];
	const index: number[] = [];
	for (let i = 0; i <= nx; i++) {
		// Denser toward the tips, where the outline curves.
		const t = Math.sin((i / nx - 0.5) * Math.PI);
		const x = (t * length) / 2;
		for (let j = 0; j <= nz; j++) {
			const v = (j / nz) * 2 - 1;
			const z = v * halfWidth(x);
			position.push(x, height(x, z) + offset, z);
			uv.push(flip ? j / nz : 1 - j / nz, x / length + 0.5);
		}
	}
	for (let i = 0; i < nx; i++) {
		for (let j = 0; j < nz; j++) {
			const a = i * (nz + 1) + j;
			const b = a + nz + 1;
			if (flip) index.push(a, b, a + 1, b, b + 1, a + 1);
			else index.push(a, a + 1, b, b, a + 1, b + 1);
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
	geometry.setIndex(index);
	geometry.computeVertexNormals();
	return geometry;
}

/** The side of the deck, joining both faces. V runs across the thickness. */
function rim() {
	const nx = 160;
	const outline: [number, number][] = [];
	for (let i = 0; i <= nx; i++) {
		const x = (Math.sin((i / nx - 0.5) * Math.PI) * length) / 2;
		outline.push([x, halfWidth(x)]);
	}
	for (let i = nx; i >= 0; i--) {
		const x = (Math.sin((i / nx - 0.5) * Math.PI) * length) / 2;
		outline.push([x, -halfWidth(x)]);
	}
	const position: number[] = [];
	const uv: number[] = [];
	const index: number[] = [];
	outline.forEach(([x, z], i) => {
		const y = height(x, z);
		position.push(x, y, z, x, y - thickness, z);
		uv.push(i / outline.length, 1, i / outline.length, 0);
	});
	for (let i = 0; i < outline.length - 1; i++) {
		const a = i * 2;
		index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
	geometry.setIndex(index);
	geometry.computeVertexNormals();
	return geometry;
}

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
	const canvas = document.createElement('canvas');
	canvas.width = w;
	canvas.height = h;
	const g = canvas.getContext('2d');
	if (g) draw(g);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	return texture;
}

/** Seven maple veneers, two of them dyed in the brand colors. */
const plies = () =>
	canvasTexture(8, 70, (g) => {
		['#c99a63', '#7a2cf0', '#d9ae77', '#b98a55', '#d9ae77', '#c8ff3d', '#c99a63'].forEach(
			(color, i) => {
				g.fillStyle = color;
				g.fillRect(0, i * 10, 8, 10);
			},
		);
	});

const grit = () => {
	const texture = canvasTexture(256, 1024, (g) => {
		g.fillStyle = '#121016';
		g.fillRect(0, 0, 256, 1024);
		for (let i = 0; i < (lite ? 7000 : 26000); i++) {
			const light = 30 + Math.random() * 60;
			g.fillStyle = `rgb(${light} ${light} ${light + 8})`;
			g.fillRect(Math.random() * 256, Math.random() * 1024, 1.4, 1.4);
		}
		g.save();
		g.translate(128, 512);
		g.rotate(Math.PI / 2);
		// The top face reads the texture mirrored across the width: undo it here.
		g.scale(-1, 1);
		g.font = '900 74px "Arial Narrow", sans-serif';
		g.textAlign = 'center';
		g.fillStyle = '#c8ff3d';
		g.fillText('QUERUBIM', 0, 26);
		g.restore();
	});
	texture.anisotropy = 8;
	return texture;
};

const metal = new THREE.MeshStandardMaterial({ color: '#c9c7d1', metalness: 1, roughness: 0.28 });
const darkMetal = new THREE.MeshStandardMaterial({
	color: '#57545f',
	metalness: 1,
	roughness: 0.4,
});
/** A lacquered surface. Phones skip the clearcoat layer, the costliest part of the shading. */
const glossy = (params: THREE.MeshStandardMaterialParameters, clearcoat: number) =>
	lite
		? new THREE.MeshStandardMaterial({ ...params, roughness: 0.32 })
		: new THREE.MeshPhysicalMaterial({ ...params, clearcoat, clearcoatRoughness: 0.3 });

export const urethane = (color: string) => glossy({ color, roughness: 0.34 }, 0.6);
const violet = new THREE.MeshStandardMaterial({ color: '#7a2cf0', roughness: 0.45 });

const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material) =>
	new THREE.Mesh(geometry, material);

/** Cylinder lying along the given axis. */
function rod(radius: number, size: number, material: THREE.Material, axis: 'x' | 'y' | 'z') {
	const part = mesh(new THREE.CylinderGeometry(radius, radius, size, 32), material);
	if (axis === 'x') part.rotation.z = Math.PI / 2;
	if (axis === 'z') part.rotation.x = Math.PI / 2;
	return part;
}

export function wheel(material: THREE.Material) {
	const profile = [
		[0.17, -0.22],
		[0.34, -0.23],
		[0.4, -0.2],
		[0.43, -0.12],
		[0.44, 0],
		[0.43, 0.12],
		[0.4, 0.2],
		[0.34, 0.23],
		[0.17, 0.22],
	].map(([r = 0, y = 0]) => new THREE.Vector2(r, y));
	const group = new THREE.Group();
	const tire = mesh(new THREE.LatheGeometry(profile, 48), material);
	tire.rotation.x = Math.PI / 2;
	group.add(tire);
	for (const side of [-1, 1]) {
		const ring = mesh(new THREE.TorusGeometry(0.15, 0.035, 12, 32), metal);
		ring.position.z = side * 0.2;
		const shield = rod(0.13, 0.04, violet, 'z');
		shield.position.z = side * 0.19;
		const nut = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 6), metal);
		nut.rotation.x = Math.PI / 2;
		nut.position.z = side * 0.25;
		group.add(ring, shield, nut);
	}
	return group;
}

function truck(x: number, tire: THREE.Material) {
	const group = new THREE.Group();
	const lean = x > 0 ? -1 : 1;
	const base = rod(0.42, 0.07, darkMetal, 'y');
	base.scale.set(1.05, 1, 0.82);
	base.position.y = -0.04;
	const kingpin = rod(0.06, 0.55, metal, 'y');
	kingpin.position.set(lean * 0.12, -0.3, 0);
	kingpin.rotation.z = lean * 0.45;
	const bushing = rod(0.15, 0.16, violet, 'y');
	bushing.position.set(lean * 0.06, -0.22, 0);
	bushing.rotation.z = lean * 0.45;
	const shape = new THREE.Shape();
	shape.moveTo(-0.82, -0.07);
	shape.quadraticCurveTo(-0.35, -0.11, -0.2, -0.22);
	shape.quadraticCurveTo(0, -0.3, 0.2, -0.22);
	shape.quadraticCurveTo(0.35, -0.11, 0.82, -0.07);
	shape.lineTo(0.82, 0.07);
	shape.lineTo(0.22, 0.17);
	shape.quadraticCurveTo(0, 0.25, -0.22, 0.17);
	shape.lineTo(-0.82, 0.07);
	const hangerGeometry = new THREE.ExtrudeGeometry(shape, {
		depth: 0.18,
		bevelSize: 0.035,
		bevelThickness: 0.035,
		bevelSegments: 3,
	});
	hangerGeometry.translate(0, 0, -0.09);
	const hanger = mesh(hangerGeometry, metal);
	hanger.rotation.y = Math.PI / 2;
	hanger.position.y = -0.5;
	const axle = rod(0.055, 2.3, darkMetal, 'z');
	axle.position.y = -0.5;
	group.add(base, kingpin, bushing, hanger, axle);
	for (const side of [-1, 1]) {
		const w = wheel(tire);
		w.position.set(0, -0.5, side * 0.9);
		group.add(w);
	}
	group.position.set(x, -thickness, 0);
	return group;
}

/** The assembled board, with handles to change the graphic and the wheel color. */
/** Builds something once and hands the same one to every board. */
function once<T>(make: () => T) {
	let value: T | undefined;
	return () => (value ??= make());
}

const topShape = once(() => face(0, false));
const bottomShape = once(() => face(-thickness, true));
const rimShape = once(rim);
const gripMap = once(grit);
const plyMap = once(plies);

export function createBoard(wheelColor = '#c8ff3d') {
	const group = new THREE.Group();
	const graphic = glossy({ roughness: 0.42 }, 0.8);
	const tire = urethane(wheelColor);
	const top = mesh(topShape(), new THREE.MeshStandardMaterial({ map: gripMap(), roughness: 0.95 }));
	const bottom = mesh(bottomShape(), graphic);
	const side = mesh(
		rimShape(),
		new THREE.MeshStandardMaterial({ map: plyMap(), roughness: 0.55, side: THREE.DoubleSide }),
	);
	group.add(top, bottom, side);
	for (const x of [-2.2, 2.2]) {
		group.add(truck(x, tire));
		for (const dx of [-0.26, 0.26]) {
			for (const z of [-0.2, 0.2]) {
				const screw = rod(0.055, 0.03, metal, 'y');
				screw.position.set(x + dx, height(x + dx, z) + 0.008, z);
				group.add(screw);
			}
		}
	}
	// Center the whole thing so flips turn around its own axis.
	for (const child of group.children) child.position.y += 0.2;

	const cache = new Map<string, THREE.Texture>();
	return {
		group,
		setArt(url: string, onReady?: () => void) {
			const apply = (texture: THREE.Texture) => {
				graphic.map = texture;
				graphic.needsUpdate = true;
				onReady?.();
			};
			const known = cache.get(url);
			if (known) {
				apply(known);
				return;
			}
			void loadTexture(url).then((texture) => {
				texture.anisotropy = lite ? 2 : 8;
				cache.set(url, texture);
				apply(texture);
			});
		},
		setWheels(color: string) {
			tire.color.set(color);
		},
	};
}

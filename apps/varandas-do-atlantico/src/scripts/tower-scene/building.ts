/**
 * The Varandas do Atlântico tower, in metres. A two-storey podium with the lobby and, on top, the
 * leisure deck with the 25 m lap pool; then 18 floors of four units (two facing the sea, two at the
 * back) and a roof. The signature is the front balconies: each slab's edge is a wave, shifted a
 * little on every floor, so the façade ripples like the sea in front of it.
 *
 * Every part rests on the one below with no coplanar visible faces, so nothing flickers.
 */
import {
	BoxGeometry,
	BufferGeometry,
	CylinderGeometry,
	ExtrudeGeometry,
	Float32BufferAttribute,
	Group,
	IcosahedronGeometry,
	InstancedBufferAttribute,
	InstancedMesh,
	Mesh,
	Object3D,
	Shape,
	type Material,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glassMaterial, PALETTE, plainMaterial, railingMaterial } from './materials';

export const FLOORS = 18;
export const STOREY = 3.1;
export const PODIUM = 7;
const SLAB = 0.32;
const WALL = STOREY - SLAB;
const HALF_WIDTH = 12;
const HALF_DEPTH = 8;
const SLAB_HALF_WIDTH = HALF_WIDTH + 0.4;
const FRONT_BALCONY = 2.5;
const BACK_BALCONY = 1.7;
const WAVE = 0.95;
/** The top floor holds the upper level of the penthouses, set back to leave a terrace with pools. */
const TERRACE_SETBACK = 3;

export type Side = 'front' | 'back';
/** Four units per floor, in this order everywhere (glow values included). */
export const UNITS: readonly { x: number; z: number; side: Side }[] = [
	{ x: -1, z: 1, side: 'front' },
	{ x: 1, z: 1, side: 'front' },
	{ x: -1, z: -1, side: 'back' },
	{ x: 1, z: -1, side: 'back' },
];

export function floorBase(floor: number) {
	return PODIUM + floor * STOREY;
}

export const TOP = floorBase(FLOORS);

/** The front balcony edge (z) at a given x: a wave whose phase climbs with the floors. */
function frontEdge(x: number, floor: number) {
	return HALF_DEPTH + FRONT_BALCONY + WAVE * Math.sin(x * 0.34 + floor * 0.42);
}

function slabGeometry(floor: number) {
	const shape = new Shape();
	shape.moveTo(-SLAB_HALF_WIDTH, -(HALF_DEPTH + BACK_BALCONY));
	shape.lineTo(SLAB_HALF_WIDTH, -(HALF_DEPTH + BACK_BALCONY));
	const steps = 64;
	for (let step = 0; step <= steps; step++) {
		const x = SLAB_HALF_WIDTH - (2 * SLAB_HALF_WIDTH * step) / steps;
		shape.lineTo(x, frontEdge(x, floor));
	}
	shape.closePath();
	// Shape y becomes world z, the extrusion goes down; then the slab sits on y = 0.
	return new ExtrudeGeometry(shape, { depth: SLAB, bevelEnabled: false })
		.rotateX(Math.PI / 2)
		.translate(0, SLAB, 0);
}

/** A vertical strip following a path on the slab: the glass balcony railing. */
function ribbon(path: [number, number][], height: number) {
	const positions: number[] = [];
	const indices: number[] = [];
	path.forEach(([x, z], index) => {
		positions.push(x, SLAB, z, x, SLAB + height, z);
		if (index > 0) {
			const a = (index - 1) * 2;
			indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
		}
	});
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
	geometry.setIndex(indices);
	geometry.computeVertexNormals();
	return geometry;
}

function railingGeometry(floor: number) {
	const x0 = SLAB_HALF_WIDTH - 0.1;
	const front: [number, number][] = [[-x0, HALF_DEPTH]];
	const steps = 64;
	for (let step = 0; step <= steps; step++) {
		const x = -x0 + (2 * x0 * step) / steps;
		front.push([x, frontEdge(x, floor) - 0.08]);
	}
	front.push([x0, HALF_DEPTH]);
	const backZ = -(HALF_DEPTH + BACK_BALCONY) + 0.08;
	const back: [number, number][] = [
		[-x0, -HALF_DEPTH],
		[-x0, backZ],
		[x0, backZ],
		[x0, -HALF_DEPTH],
	];
	const merged = mergeGeometries([ribbon(front, 1.05), ribbon(back, 1.05)]);
	if (!merged) throw new Error('Railing geometry could not be merged');
	return merged;
}

/** Concrete between the units: the spine fin that also splits the balconies, and the core's end walls. */
function finsGeometry() {
	const spineStart = -(HALF_DEPTH + BACK_BALCONY) + 0.3;
	const spineEnd = HALF_DEPTH + FRONT_BALCONY - WAVE - 0.35;
	const parts = [
		new BoxGeometry(0.4, WALL, spineEnd - spineStart).translate(
			0,
			SLAB + WALL / 2,
			(spineStart + spineEnd) / 2,
		),
		new BoxGeometry(0.6, WALL, 7).translate(-HALF_WIDTH, SLAB + WALL / 2, 0),
		new BoxGeometry(0.6, WALL, 7).translate(HALF_WIDTH, SLAB + WALL / 2, 0),
	];
	const merged = mergeGeometries(parts);
	if (!merged) throw new Error('Fin geometry could not be merged');
	return merged;
}

export interface Floor {
	group: Group;
	/** One value per unit (UNITS order): 0 dark glass, 1 lights on. */
	glow: InstancedBufferAttribute;
}

export interface Building {
	podium: Group;
	floors: Floor[];
	roof: Group;
	all: Group;
}

function shadowed<T extends Mesh | InstancedMesh>(mesh: T, cast = true): T {
	mesh.castShadow = cast;
	mesh.receiveShadow = true;
	return mesh;
}

function box(width: number, height: number, depth: number, material: Material) {
	return shadowed(new Mesh(new BoxGeometry(width, height, depth), material));
}

function buildPodium(concrete: Material, pool: Material) {
	const podium = new Group();
	const lobby = box(32.6, 4, 30.6, plainMaterial(PALETTE.lobbyGlass, 0.15, { metalness: 0.5 }));
	lobby.position.set(0, 2, 3.5);
	const upper = box(34, 3, 32, concrete);
	upper.position.set(0, 5.5, 3.5);
	const deck = box(32.4, 0.12, 9.2, plainMaterial('#c9a582', 0.85));
	deck.position.set(0, PODIUM + 0.06, 14.6);
	// The 25 m lap pool on the leisure deck, with a white stone coping.
	const coping = box(27, 0.16, 5.4, plainMaterial('#f6f3ec', 0.6));
	coping.position.set(0, PODIUM + 0.2, 15.6);
	const water = box(25, 0.06, 4, pool);
	water.position.set(0, PODIUM + 0.28, 15.6);
	water.castShadow = false;
	podium.add(lobby, upper, deck, coping, water);

	// Garden on the deck: round crowns in planters at the corners.
	const crowns = shadowed(
		new InstancedMesh(
			new IcosahedronGeometry(1.5, 0),
			plainMaterial(PALETTE.leaves, 0.9, { flatShading: true }),
			6,
		),
	);
	const spot = new Object3D();
	[
		[-15, 11.4],
		[15, 11.4],
		[-15, 18.2],
		[15, 18.2],
		[-15.2, -10.5],
		[15.2, -10.5],
	].forEach(([x = 0, z = 0], index) => {
		spot.position.set(x, PODIUM + 1.5, z);
		spot.rotation.y = index;
		spot.updateMatrix();
		crowns.setMatrixAt(index, spot.matrix);
	});
	podium.add(crowns);
	return podium;
}

function buildFloor(
	floor: number,
	glass: Material,
	concrete: Material,
	railing: Material,
	fins: BufferGeometry,
	pool: Material,
): Floor {
	const group = new Group();
	group.position.y = floorBase(floor);
	const top = floor === FLOORS - 1;

	const slab = shadowed(new Mesh(slabGeometry(floor), concrete));
	const rail = new Mesh(railingGeometry(floor), railing);
	rail.renderOrder = 1;
	group.add(slab, rail, shadowed(new Mesh(fins, concrete)));

	// The units' glass: one box per unit, from the slab to the next one.
	const unitGeometry = new BoxGeometry(1, 1, 1);
	const glow = new InstancedBufferAttribute(new Float32Array(UNITS.length), 1);
	unitGeometry.setAttribute('aGlow', glow);
	const units = shadowed(new InstancedMesh(unitGeometry, glass, UNITS.length));
	const spot = new Object3D();
	UNITS.forEach((unit, index) => {
		const depth = top && unit.side === 'front' ? 7.6 - TERRACE_SETBACK : 7.6;
		spot.position.set(unit.x * 6, SLAB + WALL / 2, unit.z * (0.35 + depth / 2));
		spot.scale.set(11.4, WALL, depth);
		spot.updateMatrix();
		units.setMatrixAt(index, spot.matrix);
	});
	group.add(units);

	if (top) {
		// The penthouses' private pools on the terrace.
		for (const x of [-6, 6]) {
			const water = box(7.5, 0.28, 2.1, pool);
			water.position.set(x, SLAB + 0.14, HALF_DEPTH - 0.4);
			water.castShadow = false;
			group.add(water);
		}
	}
	return { group, glow };
}

function buildRoof(concrete: Material) {
	const roof = new Group();
	roof.position.y = TOP;
	const back = -(HALF_DEPTH + 0.5);
	const front = HALF_DEPTH - TERRACE_SETBACK + 0.6;
	const slab = box(2 * SLAB_HALF_WIDTH, 0.5, front - back, concrete);
	slab.position.set(0, 0.25, (back + front) / 2);
	const machines = box(9, 3, 6, concrete);
	machines.position.set(0, 0.5 + 1.5, -3);
	roof.add(slab, machines);

	// Pergola over the penthouse terrace.
	const slats = shadowed(new InstancedMesh(new BoxGeometry(0.16, 0.24, 4), concrete, 21));
	const spot = new Object3D();
	for (let index = 0; index < 21; index++) {
		spot.position.set(-11 + index * 1.1, 0.12, front + 1.95);
		spot.updateMatrix();
		slats.setMatrixAt(index, spot.matrix);
	}
	const beam = box(2 * HALF_WIDTH, 0.26, 0.24, concrete);
	beam.position.set(0, 0.12, front + 3.85);
	roof.add(slats, beam);
	return roof;
}

export function buildTower(): Building {
	const concrete = plainMaterial(PALETTE.concrete, 0.75);
	const pool = plainMaterial(PALETTE.pool, 0.05, {
		metalness: 0.1,
		emissive: PALETTE.pool,
		emissiveIntensity: 0.25,
	});
	const glass = glassMaterial(STOREY, PODIUM);
	const railing = railingMaterial();
	const fins = finsGeometry();

	const podium = buildPodium(concrete, pool);
	const floors = Array.from({ length: FLOORS }, (_, floor) =>
		buildFloor(floor, glass, concrete, railing, fins, pool),
	);
	const roof = buildRoof(concrete);

	const all = new Group();
	all.add(podium, roof, ...floors.map(({ group }) => group));
	return { podium, floors, roof, all };
}

/** A palm: a leaning trunk and nine drooping fronds, in two geometries for instancing. */
export function palmGeometries() {
	const trunk = new CylinderGeometry(0.2, 0.36, 9, 6, 8, true).translate(0, 4.5, 0);
	const bend = (x: number, y: number) => x + 0.012 * y * y;
	const position = trunk.getAttribute('position');
	for (let index = 0; index < position.count; index++) {
		position.setX(index, bend(position.getX(index), position.getY(index)));
	}
	trunk.computeVertexNormals();

	const positions: number[] = [];
	const indices: number[] = [];
	const segments = 7;
	for (let frond = 0; frond < 9; frond++) {
		const angle = (frond / 9) * Math.PI * 2 + (frond % 2) * 0.2;
		const along = [Math.cos(angle), Math.sin(angle)] as const;
		const across = [-along[1], along[0]] as const;
		const start = positions.length / 3;
		for (let step = 0; step <= segments; step++) {
			const t = step / segments;
			const reach = t * 4.6;
			const height = 1.1 * t - 2.6 * t * t;
			const half = 0.55 * Math.sin(Math.PI * t) + 0.04;
			for (const side of [-1, 1]) {
				positions.push(
					along[0] * reach + across[0] * half * side,
					height,
					along[1] * reach + across[1] * half * side,
				);
			}
			if (step > 0) {
				const a = start + (step - 1) * 2;
				indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
			}
		}
	}
	const crown = new BufferGeometry();
	crown.setAttribute('position', new Float32BufferAttribute(positions, 3));
	crown.setIndex(indices);
	crown.computeVertexNormals();
	crown.translate(bend(0, 9), 9, 0);
	return { trunk, crown };
}

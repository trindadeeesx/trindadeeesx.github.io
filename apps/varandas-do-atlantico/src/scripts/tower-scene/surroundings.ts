/**
 * Everything around the tower: sky, sea, beach, the promenade with its palms, the street, a few
 * lower neighbouring towers on the seafront and the town's houses behind, fading into the haze.
 * Built from seeded random numbers, so the town looks the same on every visit.
 */
import {
	BoxGeometry,
	Color,
	ConeGeometry,
	DoubleSide,
	Group,
	InstancedMesh,
	Mesh,
	Object3D,
	PlaneGeometry,
	SphereGeometry,
	type Vector3,
} from 'three';
import { palmGeometries } from './building';
import {
	facadeMaterial,
	groundMaterial,
	PALETTE,
	plainMaterial,
	seaMaterial,
	SHORE,
	skyMaterial,
} from './materials';

/** mulberry32: small, fast, and repeatable. */
function seeded(seed: number) {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** withGround: below the horizon, the sandy ground colour (for reflections); otherwise haze. */
export function buildSky(sunDirection: Vector3, radius = 1400, withGround = false) {
	const sky = new Mesh(new SphereGeometry(radius, 32, 16), skyMaterial(sunDirection, withGround));
	sky.frustumCulled = false;
	return sky;
}

interface Footprint {
	x: number;
	z: number;
	halfWidth: number;
	halfDepth: number;
}

export function buildSurroundings(sunDirection: Vector3, seaTime: { value: number }) {
	const random = seeded(18);
	const group = new Group();

	const ground = new Mesh(new PlaneGeometry(5000, 3000), groundMaterial());
	ground.rotation.x = -Math.PI / 2;
	ground.position.z = SHORE - 1500;
	ground.receiveShadow = true;

	const sea = new Mesh(new PlaneGeometry(5000, 2600), seaMaterial(sunDirection, seaTime));
	sea.rotation.x = -Math.PI / 2;
	sea.position.z = SHORE + 1300;
	group.add(ground, sea);

	// Neighbouring towers on the seafront and in the second row, all lower than ours.
	const taken: Footprint[] = [{ x: 0, z: 0, halfWidth: 22, halfDepth: 20 }];
	const neighbourSpots = [
		[-92, 2],
		[-158, -4],
		[-232, 0],
		[96, 0],
		[164, 3],
		[238, -2],
		[-120, -150],
		[130, -165],
		[-210, -120],
		[230, -130],
	] as const;
	const neighbours = new InstancedMesh(
		new BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
		facadeMaterial(),
		neighbourSpots.length,
	);
	neighbours.castShadow = true;
	neighbours.receiveShadow = true;
	const spot = new Object3D();
	neighbourSpots.forEach(([x, z], index) => {
		const width = 18 + random() * 10;
		const depth = 14 + random() * 6;
		const height = 21 + Math.round(random() * 8) * 3;
		spot.position.set(x, 0, z);
		spot.scale.set(width, height, depth);
		spot.rotation.set(0, 0, 0);
		spot.updateMatrix();
		neighbours.setMatrixAt(index, spot.matrix);
		taken.push({ x, z, halfWidth: width / 2 + 4, halfDepth: depth / 2 + 4 });
	});
	group.add(neighbours);

	// The town: a loose grid of houses, behind the street.
	const houses: {
		x: number;
		z: number;
		width: number;
		depth: number;
		height: number;
		turn: number;
		tiled: boolean;
	}[] = [];
	// Far enough in every direction that the fog swallows the edge of town.
	for (let z = 12; z > -760; z -= 17) {
		for (let x = -820; x < 820; x += 17) {
			const hx = x + (random() - 0.5) * 6;
			const hz = z + (random() - 0.5) * 5;
			if (random() < 0.12) continue;
			const free = taken.every(
				(lot) =>
					Math.abs(hx - lot.x) > lot.halfWidth + 6 || Math.abs(hz - lot.z) > lot.halfDepth + 6,
			);
			if (!free) continue;
			houses.push({
				x: hx,
				z: hz,
				width: 7 + random() * 5,
				depth: 8 + random() * 5,
				height: random() < 0.25 ? 6.4 : 3.4,
				turn: (Math.round(random()) * Math.PI) / 2,
				tiled: random() < 0.55,
			});
		}
	}
	const walls = new InstancedMesh(
		new BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
		plainMaterial('#ffffff', 0.9),
		houses.length,
	);
	const roofs = new InstancedMesh(
		new ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0),
		plainMaterial(PALETTE.roofTiles, 0.85, { flatShading: true }),
		houses.length,
	);
	const wallColours = ['#efe8dc', '#f1dcc6', '#dbe5e1', '#efe3c5', '#e4dcd2', '#f3eee6'].map(
		(colour) => new Color(colour),
	);
	houses.forEach((house, index) => {
		spot.position.set(house.x, 0, house.z);
		spot.rotation.set(0, house.turn, 0);
		spot.scale.set(house.width, house.height, house.depth);
		spot.updateMatrix();
		walls.setMatrixAt(index, spot.matrix);
		walls.setColorAt(
			index,
			wallColours[index % wallColours.length] ?? wallColours[0] ?? new Color(),
		);
		// About half the houses have a flat concrete roof instead of tiles.
		spot.position.y = house.height;
		spot.scale.set(house.width * 1.08, house.tiled ? 2.2 : 0.001, house.depth * 1.08);
		spot.updateMatrix();
		roofs.setMatrixAt(index, spot.matrix);
	});
	walls.receiveShadow = true;
	roofs.receiveShadow = true;
	group.add(walls, roofs);

	// Palms along the promenade, and a few on the sand.
	const { trunk, crown } = palmGeometries();
	const palmSpots: [number, number][] = [];
	for (let x = -420; x <= 420; x += 15) {
		if (Math.abs(x) < 9) continue;
		palmSpots.push([x + (random() - 0.5) * 3, 34.5 + (random() - 0.5) * 1.5]);
	}
	for (let count = 0; count < 22; count++) {
		palmSpots.push([(random() - 0.5) * 600, 44 + random() * 22]);
	}
	const trunks = new InstancedMesh(trunk, plainMaterial(PALETTE.trunk, 0.9), palmSpots.length);
	const crowns = new InstancedMesh(
		crown,
		plainMaterial(PALETTE.leaves, 0.85, { side: DoubleSide }),
		palmSpots.length,
	);
	palmSpots.forEach(([x, z], index) => {
		spot.position.set(x, 0, z);
		spot.rotation.set(0, random() * Math.PI * 2, 0);
		spot.scale.setScalar(0.85 + random() * 0.35);
		spot.updateMatrix();
		trunks.setMatrixAt(index, spot.matrix);
		crowns.setMatrixAt(index, spot.matrix);
	});
	trunks.castShadow = true;
	crowns.castShadow = true;
	group.add(trunks, crowns);

	return group;
}

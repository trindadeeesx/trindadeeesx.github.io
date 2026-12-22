/** The three properties the site draws: a house, a shop and a condo. Shapes go back to front. */
import {
	box,
	camera,
	fence,
	floor,
	onFront,
	onSide,
	patrol,
	tree,
	type Layer,
	type Point3,
	type Scene,
	type Shape,
} from './iso';

const dots = (layer: Layer, places: readonly Point3[]): readonly Shape[] =>
	places.map((at): Shape => ({ kind: 'dot', layer, at }));

/** Every sensor talks to the same panel. */
const wired = (places: readonly Point3[], panel: Point3): readonly Shape[] => [
	...places.map((at): Shape => ({
		kind: 'line',
		layer: 'alarme-monitorado',
		corners: [at, panel],
		dashed: true,
	})),
	...dots('alarme-monitorado', [...places, panel]),
];

const street = (y: number, from: number, to: number, bike: number): readonly Shape[] => [
	floor('road', [from, y, 0], [to - from, 4.4]),
	{
		kind: 'line',
		layer: 'ronda-noturna',
		corners: [
			[from + 0.6, y + 2.6, 0],
			[to - 0.6, y + 2.6, 0],
		],
		dashed: true,
	},
	...patrol(bike, y + 2.6),
];

const house: Scene = {
	viewBox: '-422 -78 828 540',
	shapes: [
		...box('ground', [-1.5, -1.5, -0.7], [23, 24, 0.7]),
		floor('grass', [0, 0, 0], [20, 16]),
		floor('path', [14, 9.5, 0], [4.6, 7.8]),
		floor('path', [8.6, 10, 0], [2, 6]),
		// Back walls.
		...box('wall', [0, 0, 0], [20, 0.3, 2]),
		...fence([20, 0.15, 2], [0.15, 0.15, 2], 8),
		...box('wall', [0, 0.3, 0], [0.3, 15.4, 2]),
		...fence([0.15, 0.15, 2], [0.15, 15.85, 2], 6),
		...tree([2.4, 3.2, 0], 1.7),
		floor('shade', [15, 0.8, 0], [4.7, 9.2]),
		// Ground floor.
		...box('house', [4, 3, 0], [11, 7, 3]),
		onFront('glass', 10, [5, 7.6], [0.9, 2.3]),
		onFront('door', 10, [9, 10.2], [0, 2.3]),
		onFront('glass', 10, [11.4, 14.2], [0.5, 2.3]),
		...box('slab', [3.6, 2.6, 3], [11.8, 7.8, 0.3]),
		// Upper floor.
		...box('house', [4, 3, 3.3], [6.6, 6, 2.7]),
		onFront('glass', 9, [5, 9.6], [3.9, 5.5]),
		onSide('glass', 10.6, [4.2, 7.4], [4, 5.4]),
		...box('slab', [3.6, 2.6, 6], [7.4, 6.8, 0.3]),
		...box('slab', [4.6, 3.6, 6.3], [2, 2, 0.9]),
		// Carport.
		...box('car', [15.7, 4.8, 0.25], [1.9, 4, 0.75]),
		...box('car', [15.85, 5.6, 1], [1.6, 2.3, 0.6]),
		...box('slab', [18.2, 9.6, 0], [0.25, 0.25, 2.7]),
		...box('slab', [15.1, 3.4, 2.7], [3.5, 6.6, 0.25]),
		...wired(
			[
				[9.6, 10, 1.5],
				[6.3, 10, 1.6],
				[12.8, 10, 1.5],
				[7.3, 9, 4.7],
				[10.6, 5.8, 4.7],
			],
			[10.4, 8.6, 6.4],
		),
		...camera(
			[15.4, 10.4, 2.8],
			[
				[13.2, 11.4, 0],
				[13.6, 15.6, 0],
				[18.6, 15.6, 0],
				[18.2, 11.4, 0],
			],
		),
		...camera(
			[3.6, 10.4, 2.8],
			[
				[5.4, 11, 0],
				[8.2, 15.4, 0],
				[3.8, 15.4, 0],
				[3.6, 11.4, 0],
			],
		),
		...tree([1.9, 12.8, 0], 1.7),
		// Side and front walls, with the gate.
		...box('wall', [19.7, 0, 0], [0.3, 16, 2]),
		...fence([19.85, 0.15, 2], [19.85, 15.85, 2], 6),
		...box('wall', [0, 15.7, 0], [8.4, 0.3, 2]),
		...box('wall', [10.8, 15.7, 0], [3, 0.3, 2]),
		...box('wall', [18.8, 15.7, 0], [1.2, 0.3, 2]),
		onFront('shutter', 15.95, [8.4, 10.8], [0, 1.9]),
		onFront('shutter', 15.95, [13.8, 18.8], [0, 1.9]),
		...fence([0.15, 15.85, 2], [19.85, 15.85, 2], 8),
		...street(17.9, -1.5, 21.5, 8.6),
	],
};

const shop: Scene = {
	viewBox: '-405 -90 811 542',
	shapes: [
		...box('ground', [-1.5, -1.5, -0.7], [23, 23, 0.7]),
		floor('path', [0, 0, 0], [20, 16]),
		// Next door.
		...box('neighbor', [-1.5, 1, 0], [6, 14, 3.4]),
		onFront('neighbor', 15.01, [-0.4, 3.4], [0, 2.4]),
		// Back yard and its wall.
		...box('wall', [4.5, 0, 0], [15.5, 0.3, 2]),
		...fence([19.85, 0.15, 2], [4.6, 0.15, 2], 6),
		floor('shade', [15, 2.2, 0], [4.7, 12.6]),
		// The shop.
		...box('house', [4.5, 4, 0], [10.5, 11, 4.4]),
		...box('slab', [4.2, 3.7, 4.4], [11.1, 11.6, 0.35]),
		...box('slab', [7, 6, 4.75], [2.6, 2.2, 1]),
		onFront('sign', 15.02, [5, 14.5], [3.1, 4]),
		onFront('glass', 15.02, [5.2, 9.8], [0, 2.7]),
		onFront('shutter', 15.03, [5.2, 9.8], [1.5, 2.7]),
		onFront('glass', 15.02, [10.6, 14.3], [0.6, 2.7]),
		onSide('door', 15.02, [6, 7.3], [0, 2.3]),
		onSide('glass', 15.02, [9.6, 12.6], [1.6, 2.6]),
		...wired(
			[
				[7.5, 15.05, 1.3],
				[12.4, 15.05, 1.7],
				[15.05, 6.6, 1.4],
				[15.05, 11.1, 2.1],
			],
			[13.6, 13.4, 5],
		),
		...camera(
			[14.9, 15.3, 3.3],
			[
				[13.4, 15.6, 0],
				[14.4, 17.6, 0],
				[5, 17.6, 0],
				[6.4, 15.6, 0],
			],
		),
		...camera(
			[15.3, 13.6, 3.3],
			[
				[15.4, 12, 0],
				[19, 11, 0],
				[19, 4.4, 0],
				[15.4, 5, 0],
			],
		),
		...tree([17.6, 2.4, 0], 1.3),
		// Side passage, closed by a gate.
		...box('wall', [19.7, 0, 0], [0.3, 15, 2]),
		...fence([19.85, 0.15, 2], [19.85, 14.85, 2], 5),
		onFront('shutter', 14.9, [15.1, 19.7], [0, 1.9]),
		...street(17.4, -1.5, 21.5, 11.5),
	],
};

const floors = [1, 2, 3, 4, 5, 6];
const condo: Scene = {
	viewBox: '-422 -276 828 738',
	shapes: [
		...box('ground', [-1.5, -1.5, -0.7], [23, 24, 0.7]),
		floor('grass', [0, 0, 0], [20, 16]),
		floor('path', [13.6, 8, 0], [5, 9.8]),
		...box('wall', [0, 0, 0], [20, 0.3, 2]),
		...fence([20, 0.15, 2], [0.15, 0.15, 2], 8),
		...box('wall', [0, 0.3, 0], [0.3, 15.4, 2]),
		...fence([0.15, 0.15, 2], [0.15, 15.85, 2], 6),
		floor('shade', [13.2, 0.3, 0], [6.5, 8.9]),
		// The building.
		...box('house', [3.6, 1.8, 0], [9.6, 7.4, 15]),
		...floors.flatMap((level) => [
			onFront('glass', 9.21, [4.3, 7.8], [level * 2.1 + 0.6, level * 2.1 + 2]),
			onFront('glass', 9.21, [9, 12.5], [level * 2.1 + 0.6, level * 2.1 + 2]),
			onSide('glass', 13.21, [2.8, 5], [level * 2.1 + 0.8, level * 2.1 + 2]),
			onSide('glass', 13.21, [6.2, 8.4], [level * 2.1 + 0.8, level * 2.1 + 2]),
			...box('slab', [4.1, 9.2, level * 2.1 + 0.3], [3.9, 0.9, 0.3]),
			...box('slab', [8.8, 9.2, level * 2.1 + 0.3], [3.9, 0.9, 0.3]),
		]),
		onFront('glass', 9.21, [7.2, 9.8], [0, 2]),
		onSide('shutter', 13.21, [3, 7.6], [0, 2.1]),
		...box('slab', [3.3, 1.5, 15], [10.2, 8, 0.4]),
		...box('slab', [6.6, 3.6, 15.4], [3.4, 3, 1.3]),
		// Pool and garden.
		floor('water', [2, 11.4, 0.02], [5, 2.6]),
		...tree([1.5, 10, 0], 1.1),
		...camera(
			[13.4, 9.3, 3],
			[
				[13.6, 10, 0],
				[13.8, 15.4, 0],
				[18.4, 15.4, 0],
				[18.2, 10, 0],
			],
		),
		...camera(
			[3.6, 9.3, 3],
			[
				[7.8, 10.6, 0],
				[8, 14.8, 0],
				[1.4, 14.8, 0],
				[1.6, 10.6, 0],
			],
		),
		// Gatehouse.
		...box('house', [10.9, 13, 0], [2.6, 2.7, 2.6]),
		onFront('glass', 15.71, [11.2, 13.2], [1, 2.1]),
		onSide('glass', 13.51, [13.4, 15.2], [1, 2.1]),
		...box('slab', [10.6, 12.7, 2.6], [3.2, 3.3, 0.25]),
		...wired(
			[
				[8.5, 9.25, 1.2],
				[13.25, 5.3, 1.2],
				[12.2, 15.75, 1.6],
			],
			[12.2, 14.4, 3],
		),
		...box('wall', [19.7, 0, 0], [0.3, 16, 2]),
		...fence([19.85, 0.15, 2], [19.85, 15.85, 2], 6),
		...box('wall', [0, 15.7, 0], [10.6, 0.3, 2]),
		...box('wall', [18.8, 15.7, 0], [1.2, 0.3, 2]),
		onFront('shutter', 15.95, [13.8, 18.8], [0, 1.9]),
		...fence([0.15, 15.85, 2], [10.6, 15.85, 2], 4),
		...street(17.9, -1.5, 21.5, 5),
	],
};

export const scenes = { house, shop, condo };
export type SceneName = keyof typeof scenes;

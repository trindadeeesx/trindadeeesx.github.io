/**
 * The shapes the city lights take along the page. Each builder returns exactly `count` lights, so
 * light number 37 of the city is light number 37 of the house: the morph is just a trip between the
 * two. Every shape is sorted from left to right, which keeps those trips short.
 */

/** What a light does once its shape is in place (see draw.ts and lights.ts). */
export type Role =
	| 'plain'
	/** The window whose sensor goes off. */
	| 'sensor'
	/** Turns with the camera, around its lens. */
	| 'camera'
	| 'dog'
	/** Carries the pulse of the electric fence. */
	| 'wire'
	/** The broken ends of the wire: the only orange lights at 2h47. */
	| 'cut';

export interface Light {
	x: number;
	y: number;
	w: number;
	h: number;
	alpha: number;
	role: Role;
}

export interface Box {
	x: number;
	y: number;
	w: number;
	h: number;
}

export interface Point {
	x: number;
	y: number;
}

/** The part of the canvas a shape can use, next to the text (or above it on a phone). */
export interface View {
	width: number;
	height: number;
	/** Where the scene's shape goes. */
	stage: Box;
	/** Size of one lit window, in CSS pixels. */
	unit: number;
	count: number;
}

export type Random = () => number;

/** Same sequence on every visit, so the city doesn't change between reloads. */
export function seeded(seed: number): Random {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
	};
}

const mixed = (a: number, b: number, t: number): number => a + (b - a) * t;

function light(x: number, y: number, size: Point, alpha: number, role: Role = 'plain'): Light {
	return { x, y, w: size.x, h: size.y, alpha, role };
}

/**
 * `count` points at even steps along a set of lines, longer lines getting more of them. With
 * `thick`, they alternate between the two sides of the line, that far apart.
 */
function along(lines: Point[][], count: number, thick = 0): Point[] {
	const segments = lines.flatMap((line) =>
		line.slice(1).map((end, index) => {
			const start = line[index] ?? end;
			return { start, end, length: Math.hypot(end.x - start.x, end.y - start.y) };
		}),
	);
	const total = segments.reduce((sum, { length }) => sum + length, 0);
	const points: Point[] = [];
	let passed = 0;
	for (const { start, end, length } of segments) {
		const until = passed + length;
		while (points.length < count && ((points.length + 0.5) / count) * total <= until) {
			const t = (((points.length + 0.5) / count) * total - passed) / length;
			const side = ((points.length % 2 ? 0.5 : -0.5) * thick) / length;
			points.push({
				x: mixed(start.x, end.x, t) - (end.y - start.y) * side,
				y: mixed(start.y, end.y, t) + (end.x - start.x) * side,
			});
		}
		passed = until;
	}
	return points;
}

/** Tops the shape up with faint lights far away, or trims it, then sorts it left to right. */
function complete(lights: Light[], view: View, random: Random): Light[] {
	const { width, height, unit, count } = view;
	const result = lights.slice(0, count);
	while (result.length < count) {
		const size = unit * (0.4 + random() * 0.4);
		result.push(
			light(random() * width, random() * height, { x: size, y: size }, 0.1 + random() * 0.18),
		);
	}
	return result.sort((a, b) => a.x - b.x);
}

/** Where the sea starts, seen from the mast. */
export const horizonOf = (view: View): number => Math.round(view.height * 0.79);

/** The buildings behind the lights, taller to the right so they stay clear of the headline. */
export function skyline(view: View): Box[] {
	const random = seeded(11);
	const horizon = horizonOf(view);
	const buildings: Box[] = [];
	let x = -view.unit * 3;
	while (x < view.width) {
		const w = view.unit * (8 + Math.floor(random() * 13));
		const slope = 0.35 + 0.65 * Math.min(1, x / view.width + 0.05);
		const h = view.height * (0.06 + 0.23 * random() ** 1.4) * slope;
		buildings.push({ x, y: horizon - h, w, h });
		x += w + (random() < 0.3 ? view.unit * (2 + random() * 5) : 1);
	}
	return buildings;
}

export function city(view: View): Light[] {
	const random = seeded(23);
	const { unit, count } = view;
	const horizon = horizonOf(view);
	const size = { x: unit * 0.75, y: unit };
	const windows: Light[] = [];
	for (const building of skyline(view)) {
		for (let x = building.x + unit; x < building.x + building.w - unit; x += unit * 2) {
			for (let y = building.y + unit * 1.4; y < horizon - unit; y += unit * 2.3) {
				windows.push(light(x, y, size, 0.45 + random() * 0.55));
			}
		}
	}
	for (let i = windows.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		const a = windows[i];
		const b = windows[j];
		if (a && b) [windows[i], windows[j]] = [b, a];
	}
	const lit = windows.slice(0, Math.floor(count * 0.76));
	// The rest is their reflection on the water, wider and fainter the closer it gets to the ship.
	const reflections = lit.slice(0, count - lit.length).map((source) => {
		const depth = (horizon - source.y) * 0.62 + unit * (1 + random() * 3);
		return light(
			source.x + (random() - 0.5) * unit * 3,
			horizon + depth,
			{ x: unit * (0.9 + random() * 1.8), y: Math.max(1, unit * 0.22) },
			0.4 * source.alpha * Math.max(0.25, 1 - depth / (view.height * 0.2)),
		);
	});
	return complete([...lit, ...reflections], view, random);
}

/** A house with one window that will not stay quiet. */
export function house(view: View): Light[] {
	const random = seeded(31);
	const { stage, unit, count } = view;
	const side = Math.min(stage.w, stage.h * 1.12);
	const at = (x: number, y: number): Point => ({
		x: stage.x + (stage.w - side) / 2 + x * side,
		y: stage.y + (stage.h - side * 0.9) / 2 + y * side * 0.9,
	});
	const outline = [
		[at(0.02, 0.5), at(0.5, 0.06), at(0.98, 0.5)],
		[at(0.13, 0.44), at(0.13, 1)],
		[at(0.87, 0.44), at(0.87, 1)],
		[at(0.43, 1), at(0.43, 0.7), at(0.57, 0.7), at(0.57, 1)],
		[at(0.72, 0.24), at(0.72, 0.1), at(0.8, 0.1), at(0.8, 0.31)],
		[at(-0.06, 1), at(1.06, 1)],
	];
	const size = { x: unit * 0.8, y: unit };
	const lights = along(outline, Math.floor(count * 0.66), unit * 1.9).map(({ x, y }) =>
		light(x, y, size, 0.75 + random() * 0.25),
	);
	const pane = Math.max(4, Math.round(Math.sqrt(count * 0.06)));
	for (const [left, role] of [
		[0.21, 'plain'],
		[0.66, 'sensor'],
	] as const) {
		for (let column = 0; column < pane; column++) {
			for (let row = 0; row < pane; row++) {
				const { x, y } = at(left + (column / (pane - 1)) * 0.13, 0.58 + (row / (pane - 1)) * 0.15);
				lights.push(light(x, y, size, role === 'sensor' ? 1 : 0.8, role));
			}
		}
	}
	return complete(lights, view, random);
}

const DOG = [
	'.........#.#..',
	'#........####.',
	'#........#####',
	'.#.......###..',
	'.##########...',
	'..#########...',
	'..#########...',
	'..#.#...#.#...',
	'..#.#...#.#...',
];

/** The camera's lens, which the sweep turns around. */
export function lensOf({ stage }: View): Point {
	return { x: stage.x + stage.w * 0.16, y: stage.y + stage.h * 0.2 };
}

/** A camera on the left, its field of view, and what made the noise in the yard. */
export function camera(view: View): Light[] {
	const random = seeded(43);
	const { stage, unit, count } = view;
	const lens = lensOf(view);
	const reach = Math.min(stage.w * 0.86, stage.h * 1.02);
	const size = { x: unit * 0.8, y: unit };
	const lights: Light[] = [];
	const aim = 0.62;
	const turned = (along_: number, across: number): Point => ({
		x: lens.x + Math.cos(aim) * along_ - Math.sin(aim) * across,
		y: lens.y + Math.sin(aim) * along_ + Math.cos(aim) * across,
	});
	for (let column = 0; column < 11; column++) {
		for (let row = -2; row <= 2; row++) {
			const { x, y } = turned(-unit * 1.9 * column, row * unit * 1.9);
			lights.push(light(x, y, size, column === 0 ? 1 : 0.8, 'camera'));
		}
	}
	const mount = turned(-unit * 11, 0);
	for (const point of along(
		[
			[mount, { x: stage.x, y: mount.y }],
			[
				{ x: stage.x, y: mount.y - unit * 9 },
				{ x: stage.x, y: mount.y + unit * 9 },
			],
		],
		Math.floor(count * 0.05),
	)) {
		lights.push(light(point.x, point.y, size, 0.7));
	}
	const pixel = unit * 1.5;
	const dogAt = {
		x: lens.x + Math.cos(aim) * reach * 0.78 - pixel * 7,
		y: lens.y + Math.sin(aim) * reach * 0.78 - pixel * 5,
	};
	DOG.forEach((line, row) => {
		[...line].forEach((cell, column) => {
			if (cell !== '#') return;
			const spot = { x: unit * 1.2, y: unit * 1.2 };
			lights.push(light(dogAt.x + column * pixel, dogAt.y + row * pixel, spot, 1, 'dog'));
		});
	});
	// Rows of light spreading from the lens, with a gap left around the dog.
	const left = Math.floor(count * 0.92) - lights.length;
	const rings = Math.max(8, Math.round(Math.sqrt(left / 1.7)));
	const weight = (rings * (rings + 1)) / 2;
	for (let ring = 1; ring <= rings; ring++) {
		const radius = unit * 5 + (reach - unit * 5) * (ring / rings);
		const inRing = Math.max(2, Math.round((left * ring) / weight));
		for (let i = 0; i < inRing; i++) {
			const angle = aim + ((i + 0.5) / inRing - 0.5) * 0.86;
			const x = lens.x + Math.cos(angle) * radius;
			const y = lens.y + Math.sin(angle) * radius;
			const near =
				Math.abs(x - dogAt.x - pixel * 7) < pixel * 9 &&
				Math.abs(y - dogAt.y - pixel * 4.5) < pixel * 6.5;
			lights.push(light(x, y, size, near ? 0.08 : 0.62 - 0.3 * (ring / rings), 'camera'));
		}
	}
	return complete(lights, view, random);
}

/** Where the wire is cut at 2h47. */
export function cutOf({ stage }: View): Point {
	return { x: stage.x + stage.w * 0.58, y: stage.y + stage.h * 0.36 };
}

function fenceLights(view: View, broken: boolean): Light[] {
	const random = seeded(57);
	const { stage, unit, count, width } = view;
	const cut = cutOf(view);
	const right = Math.min(width, stage.x + stage.w * 1.08);
	const top = stage.y + stage.h * 0.18;
	const wall = stage.y + stage.h * 0.62;
	const lights: Light[] = [];
	const brick = { x: unit * 3.1, y: unit * 1.1 };
	const rows = 6;
	const rowHeight = (stage.y + stage.h * 0.96 - wall) / rows;
	const columns = Math.floor((count * 0.24) / rows);
	const step = (right - stage.x) / columns;
	for (let row = 0; row < rows; row++) {
		for (let column = 0; column < columns; column++) {
			const x = stage.x + (column + (row % 2 ? 0.5 : 0)) * step;
			lights.push(light(x, wall + row * rowHeight, { ...brick, x: step * 0.74 }, 0.42));
		}
	}
	const posts = 5;
	const postLines = Array.from({ length: posts }, (_, index) => {
		const x = stage.x + ((right - stage.x) * (index + 0.25)) / (posts - 0.5);
		return [
			{ x, y: top - unit * 2 },
			{ x, y: wall - unit },
		];
	});
	for (const { x, y } of along(postLines, Math.floor(count * 0.13), unit * 1.6)) {
		lights.push(light(x, y, { x: unit, y: unit }, 0.6));
	}
	const wires = 4;
	const wireCount = Math.floor((count * 0.6) / wires);
	const gap = stage.w * 0.17;
	for (let wire = 0; wire < wires; wire++) {
		const base = top + ((wall - top) * (wire + 0.2)) / wires;
		for (let i = 0; i < wireCount; i++) {
			let x = stage.x + ((i + 0.5) / wireCount) * (right - stage.x);
			let y = base;
			let role: Role = 'wire';
			const distance = Math.abs(x - cut.x);
			if (broken && distance < gap) {
				// The loose ends fall and curl back from the cut.
				const loose = 1 - distance / gap;
				y += loose ** 1.6 * (wall - base) * 0.95;
				x += Math.sign(x - cut.x) * loose * gap * 0.42;
				role = 'cut';
			}
			lights.push(light(x, y, { x: unit * 1.05, y: unit * 0.7 }, 0.95, role));
		}
	}
	return complete(lights, view, random);
}

export const fence = (view: View): Light[] => fenceLights(view, false);
export const cutFence = (view: View): Light[] => fenceLights(view, true);

/** The neighborhood from above: streets as lines, seen at a slant. */
function streetPoint({ stage }: View, column: number, row: number): Point {
	const x = column / 6 - 0.5;
	const y = row / 5 - 0.5;
	return {
		x: stage.x + stage.w * (0.5 + x * 0.86 - y * 0.24),
		y: stage.y + stage.h * (0.5 + y * 0.8 + x * 0.2),
	};
}

export function patrol(view: View): Light[] {
	const random = seeded(71);
	const { unit, count } = view;
	// Phones have fewer lights: nearly all of them go to the streets, or the map turns to noise.
	const few = count < 1000;
	const lines: Point[][] = [];
	for (let row = 0; row <= 5; row++) {
		lines.push([streetPoint(view, 0, row), streetPoint(view, 6, row)]);
	}
	for (let column = 0; column <= 6; column++) {
		lines.push([streetPoint(view, column, 0), streetPoint(view, column, 5)]);
	}
	const lights = along(lines, Math.floor(count * (few ? 0.82 : 0.6)), few ? 0 : unit * 1.8).map(
		({ x, y }) => light(x, y, { x: unit * 0.7, y: unit * 0.7 }, 0.6 + random() * 0.3),
	);
	while (lights.length < count * 0.95) {
		const { x, y } = streetPoint(
			view,
			Math.floor(random() * 6) + 0.22 + random() * 0.56,
			Math.floor(random() * 5) + 0.22 + random() * 0.56,
		);
		lights.push(light(x, y, { x: unit * 1.5, y: unit * 1.1 }, 0.3 + random() * 0.4));
	}
	return complete(lights, view, random);
}

/** The street corners the motorcycle goes through, back to where it started. */
export function patrolRoute(view: View): Point[] {
	const corners: [number, number][] = [
		[0, 1],
		[2, 1],
		[2, 3],
		[4, 3],
		[4, 1],
		[5, 1],
		[5, 4],
		[3, 4],
		[3, 2],
		[1, 2],
		[1, 4],
		[0, 4],
		[0, 1],
	];
	return corners.map(([column, row]) => streetPoint(view, column, row));
}

/** Everyone looks at the same spot: the fence stays, the rest closes in around the cut. */
export function gather(view: View): Light[] {
	const random = seeded(83);
	const { stage, unit, count } = view;
	const cut = cutOf(view);
	const centre = { x: cut.x, y: stage.y + stage.h * 0.44 };
	const lights = cutFence(view).filter(
		({ role }, index) => role === 'cut' || (role === 'wire' && index % 2 === 0),
	);
	const left = count - lights.length;
	const inner = Math.min(stage.w, stage.h) * 0.27;
	const rings = 6;
	for (let ring = 0; ring < rings; ring++) {
		const radius = inner + ring * unit * 3.4;
		const inRing = Math.floor(left / rings);
		for (let i = 0; i < inRing; i++) {
			const angle = ((i + (ring % 2) / 2) / inRing) * Math.PI * 2;
			lights.push(
				light(
					centre.x + Math.cos(angle) * radius,
					centre.y + Math.sin(angle) * radius,
					{ x: unit * 0.85, y: unit * 0.85 },
					1 - ring * 0.14,
				),
			);
		}
	}
	return complete(lights, view, random);
}

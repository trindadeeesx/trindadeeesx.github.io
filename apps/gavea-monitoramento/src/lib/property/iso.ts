/**
 * Small isometric kit for the property drawings. A scene is a list of shapes, back to front, in
 * meters: x runs to the right of the street, y comes towards it and z goes up.
 */
export type Point3 = readonly [x: number, y: number, z: number];

/** Service ids that light up a part of the drawing. */
export type Layer = 'alarme-monitorado' | 'cameras' | 'cerca-eletrica' | 'ronda-noturna';

/** What the shape is made of. Colors live in Property.astro. */
export type Tone =
	| 'ground'
	| 'grass'
	| 'shade'
	| 'path'
	| 'road'
	| 'house'
	| 'slab'
	| 'wall'
	| 'glass'
	| 'door'
	| 'shutter'
	| 'sign'
	| 'car'
	| 'leaf'
	| 'water'
	| 'neighbor';

export type Side = 'top' | 'front' | 'side';

export type Shape =
	| { kind: 'face'; tone: Tone; side: Side; corners: readonly Point3[] }
	/** Service equipment: only drawn in full when its layer is on. */
	| { kind: 'line'; layer: Layer; corners: readonly Point3[]; dashed?: boolean }
	| { kind: 'area'; layer: Layer; corners: readonly Point3[]; solid?: boolean }
	| { kind: 'dot'; layer: Layer; at: Point3 };

export interface Scene {
	/** Corner and size of the drawing, in SVG units. */
	viewBox: string;
	shapes: readonly Shape[];
}

const UNIT = 20;
const COS_30 = Math.cos(Math.PI / 6);
const round = (value: number): number => Math.round(value * 10) / 10;

export function project([x, y, z]: Point3): [number, number] {
	return [round((x - y) * COS_30 * UNIT), round(((x + y) / 2 - z) * UNIT)];
}

const toPath = (corners: readonly Point3[], closed: boolean): string =>
	`M${corners.map((corner) => project(corner).join(' ')).join('L')}${closed ? 'Z' : ''}`;

/** What the component draws: one element for each run of shapes that look the same. */
export type Stroke =
	| { kind: 'path'; className: string; layer?: Layer; d: string }
	| { kind: 'dot'; layer: Layer; at: readonly [number, number] };

export function toStrokes(shapes: readonly Shape[]): readonly Stroke[] {
	const strokes: Stroke[] = [];
	for (const shape of shapes) {
		if (shape.kind === 'dot') {
			strokes.push({ kind: 'dot', layer: shape.layer, at: project(shape.at) });
			continue;
		}
		let className = 'line';
		if (shape.kind === 'face') className = `${shape.tone} ${shape.side}`;
		else if (shape.kind === 'area') className = shape.solid ? 'area solid' : 'area';
		else if (shape.dashed) className = 'line dashed';
		const layer = shape.kind === 'face' ? undefined : shape.layer;
		const d = toPath(shape.corners, shape.kind !== 'line');
		const last = strokes.at(-1);
		if (last?.kind === 'path' && last.className === className && last.layer === layer) {
			last.d += d;
		} else {
			strokes.push({ kind: 'path', className, ...(layer && { layer }), d });
		}
	}
	return strokes;
}

/** Flat rectangle on the ground (or any height). */
export const floor = (
	tone: Tone,
	[x, y, z]: Point3,
	[width, depth]: readonly [number, number],
): Shape => ({
	kind: 'face',
	tone,
	side: 'top',
	corners: [
		[x, y, z],
		[x + width, y, z],
		[x + width, y + depth, z],
		[x, y + depth, z],
	],
});

/** Rectangle on a wall that faces the street: windows, doors, signs. */
export const onFront = (
	tone: Tone,
	y: number,
	[x1, x2]: readonly [number, number],
	[z1, z2]: readonly [number, number],
): Shape => ({
	kind: 'face',
	tone,
	side: 'front',
	corners: [
		[x1, y, z1],
		[x2, y, z1],
		[x2, y, z2],
		[x1, y, z2],
	],
});

/** Rectangle on a wall that faces the side of the lot. */
export const onSide = (
	tone: Tone,
	x: number,
	[y1, y2]: readonly [number, number],
	[z1, z2]: readonly [number, number],
): Shape => ({
	kind: 'face',
	tone,
	side: 'side',
	corners: [
		[x, y1, z1],
		[x, y2, z1],
		[x, y2, z2],
		[x, y1, z2],
	],
});

/** The three visible faces of a box. */
export const box = (
	tone: Tone,
	[x, y, z]: Point3,
	[width, depth, height]: Point3,
): readonly Shape[] => [
	onFront(tone, y + depth, [x, x + width], [z, z + height]),
	onSide(tone, x + width, [y, y + depth], [z, z + height]),
	floor(tone, [x, y, z + height], [width, depth]),
];

/** Round tree: stacked rings that read as a trimmed crown. */
export const tree = ([x, y, z]: Point3, size: number): readonly Shape[] => {
	const ring = (radius: number, height: number, side: Side): Shape => ({
		kind: 'face',
		tone: 'leaf',
		side,
		corners: Array.from({ length: 14 }, (_, i): Point3 => {
			const angle = (i / 14) * Math.PI * 2;
			return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, z + height];
		}),
	});
	return [
		...box('door', [x - 0.1, y - 0.1, z], [0.2, 0.2, size * 0.7]),
		ring(size * 0.62, size * 0.7, 'side'),
		ring(size * 0.8, size * 0.95, 'side'),
		ring(size * 0.78, size * 1.2, 'front'),
		ring(size * 0.58, size * 1.45, 'top'),
	];
};

/** Posts and four wires along the top of a wall, from one corner to the other. */
export const fence = (from: Point3, to: Point3, posts: number): readonly Shape[] => {
	const at = (t: number, lift: number): Point3 => [
		from[0] + (to[0] - from[0]) * t,
		from[1] + (to[1] - from[1]) * t,
		from[2] + (to[2] - from[2]) * t + lift,
	];
	const layer = 'cerca-eletrica';
	return [
		...Array.from({ length: posts + 1 }, (_, i): Shape => ({
			kind: 'line',
			layer,
			corners: [at(i / posts, 0), at(i / posts, 1)],
		})),
		...[0.28, 0.5, 0.72, 0.94].map((lift): Shape => ({
			kind: 'line',
			layer,
			corners: [at(0, lift), at(1, lift)],
		})),
	];
};

/** A camera on a wall and the patch of ground it sees. */
export const camera = (at: Point3, sees: readonly Point3[]): readonly Shape[] => [
	{ kind: 'area', layer: 'cameras', corners: sees },
	...sees.map((corner): Shape => ({ kind: 'line', layer: 'cameras', corners: [at, corner] })),
	{ kind: 'dot', layer: 'cameras', at },
];

/** The patrol on a motorcycle, seen from the side, riding along the street. */
export const patrol = (x: number, y: number): readonly Shape[] => {
	const layer = 'ronda-noturna';
	const flat = (points: readonly (readonly [number, number])[]): Shape => ({
		kind: 'area',
		layer,
		solid: true,
		corners: points.map(([dx, z]): Point3 => [x + dx, y, z]),
	});
	const disc = (dx: number, z: number, radius: number): Shape =>
		flat(
			Array.from({ length: 16 }, (_, i) => {
				const angle = (i / 16) * Math.PI * 2;
				return [dx + Math.cos(angle) * radius, z + Math.sin(angle) * radius] as const;
			}),
		);
	return [
		disc(0, 0.45, 0.45),
		disc(1.9, 0.45, 0.45),
		// Frame and tank.
		flat([
			[0.05, 0.62],
			[0.35, 1.02],
			[1.2, 1.12],
			[1.65, 1.35],
			[1.85, 0.62],
			[1.2, 0.42],
			[0.6, 0.42],
		]),
		// Rider.
		flat([
			[0.5, 1.02],
			[0.62, 1.75],
			[0.95, 1.95],
			[1.6, 1.5],
			[1.55, 1.34],
			[1.05, 1.5],
			[1.05, 1.08],
		]),
		disc(0.98, 2.2, 0.27),
	];
};

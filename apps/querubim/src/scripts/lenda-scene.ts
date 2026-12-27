/**
 * The legend's paintings on one canvas that stays behind the pages of paper. Each chapter has a
 * window in the page; scrolling through it plays that painting, and a ring of noise with gold grain
 * on its edge dissolves the one before into it. Nothing runs while no window is on screen.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gargoyle from '../assets/images/deck-gargula.jpg';
import guardian from '../assets/images/deck.jpg';
import { createBoard } from './board';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const vertex = /* glsl */ `
	varying vec2 vUv;
	void main() {
		vUv = uv;
		gl_Position = vec4(position.xy, 0.0, 1.0);
	}
`;

const fragment = /* glsl */ `
	uniform sampler2D tOld;
	uniform sampler2D tNew;
	uniform float progress;
	uniform vec2 size;
	varying vec2 vUv;

	float hash(vec2 v) {
		return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453);
	}

	float noise(vec2 v) {
		vec2 i = floor(v);
		vec2 f = fract(v);
		f = f * f * (3.0 - 2.0 * f);
		return mix(
			mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
			mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x),
			f.y
		);
	}

	float tone(sampler2D map, vec2 uv) {
		return sqrt(dot(texture2D(map, uv).rgb, vec3(0.299, 0.587, 0.114)));
	}

	// The painting as a sepia engraving, only next to the edge.
	vec3 engraving(sampler2D map, vec2 uv) {
		vec2 near = 1.5 / size;
		float c = tone(map, uv);
		float slope = abs(c - tone(map, uv + vec2(near.x, 0.0))) + abs(c - tone(map, uv + vec2(0.0, near.y)));
		return vec3(0.05, 0.04, 0.05) + vec3(0.86, 0.74, 0.5) * clamp(slope * 5.0 - 0.08, 0.0, 1.0);
	}

	void main() {
		vec2 q = (vUv - 0.5) * vec2(size.x / size.y, 1.0);
		float far = length(vec2(size.x / size.y, 1.0)) * 0.5;
		float radius = progress * (far + 0.45) - 0.2;
		float edge = length(q) + noise(q * 5.0) * 0.22 + noise(q * 19.0) * 0.07 - 0.145 - radius;
		float show = smoothstep(0.0, 0.08, progress) * smoothstep(1.0, 0.9, progress);

		vec3 before = texture2D(tOld, vUv).rgb;
		if (edge > 0.0 && edge < 0.2) {
			before = mix(before, engraving(tOld, vUv), (1.0 - smoothstep(0.0, 0.2, edge)) * show);
		}
		vec3 after = texture2D(tNew, vUv).rgb;
		if (edge <= 0.0 && edge > -0.14) {
			after = mix(after, engraving(tNew, vUv), smoothstep(-0.14, 0.0, edge) * show);
		}
		vec3 color = mix(after, before, smoothstep(-0.003, 0.003, edge));

		// 240 cells close the circle.
		float angle = atan(q.y, q.x) * 38.197;
		vec2 polar = vec2(angle, (length(q) - progress * 0.4) * 60.0);
		float seed = hash(floor(polar));
		float grain = (1.0 - smoothstep(0.14, 0.22, length(fract(polar) - 0.5))) * step(0.86, seed);
		float border = grain * exp(-edge * edge * 900.0);
		float line = 1.0 - smoothstep(0.001, 0.004, abs(edge));
		color = mix(color, vec3(0.93, 0.76, 0.38), line * 0.8 * show);
		color = mix(color, vec3(1.0, 0.87, 0.52), border * show);
		gl_FragColor = vec4(color, 1.0);
	}
`;

/** The parchment past its edge: the same noise and gold grain as the dissolve between paintings. */
const fringeFragment = /* glsl */ `
	uniform sampler2D tile;
	uniform vec2 size;
	uniform vec2 origin;
	uniform float ratio;
	uniform float edge;
	uniform float side;
	uniform float reach;

	float hash(vec2 v) {
		return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453);
	}

	float noise(vec2 v) {
		vec2 i = floor(v);
		vec2 f = fract(v);
		f = f * f * (3.0 - 2.0 * f);
		return mix(
			mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
			mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x),
			f.y
		);
	}

	void main() {
		vec2 px = vec2(gl_FragCoord.x / ratio, size.y - gl_FragCoord.y / ratio);
		// Distance out of the page, into the painting; the noise travels with the page.
		float away = (edge - px.y) * side;
		vec2 q = vec2(px.x, px.y - edge) / 110.0 + side * 7.0;
		float n = noise(q) * 0.62 + noise(q * 3.7) * 0.26 + noise(q * 13.0) * 0.12;
		float cut = away / reach + (n - 0.5) * 0.9 - 0.45;

		vec2 at = (px - origin) / 256.0;
		vec3 paper = texture2D(tile, vec2(at.x, 1.0 - at.y)).rgb;
		float solid = away <= 0.0 ? 1.0 : 1.0 - smoothstep(-0.02, 0.02, cut);
		// A thin haze of paper over the painting, so the cut is not dry.
		float haze = 0.45 * (1.0 - smoothstep(0.0, 0.22, cut)) * step(0.0, away);

		float apart = cut * reach;
		float line = 1.0 - smoothstep(1.0, 3.5, abs(apart));
		vec2 cell = vec2(px.x, px.y - edge) / 5.0;
		// Each speck sits off its cell's center, so no grid shows.
		vec2 id = floor(cell);
		vec2 off = vec2(hash(id + 3.1), hash(id + 9.7)) - 0.5;
		float speck = length(fract(cell) - 0.5 - off * 0.6);
		float grain = (1.0 - smoothstep(0.08, 0.3, speck)) * step(0.82, hash(id));
		float gold = max(line * 0.75, grain * exp(-apart * apart / 500.0)) * step(0.0, away);

		vec3 color = mix(paper, mix(vec3(0.93, 0.76, 0.38), vec3(1.0, 0.87, 0.52), grain), gold);
		gl_FragColor = vec4(color, max(max(solid, haze), gold));
	}
`;

/** A square of parchment in the sheet's color, with its grain: the page's background. */
function parchment(color: string) {
	const sheet = document.createElement('canvas');
	sheet.width = sheet.height = 256;
	const g = must(sheet.getContext('2d'));
	g.fillStyle = color;
	g.fillRect(0, 0, 256, 256);
	const pixels = g.getImageData(0, 0, 256, 256);
	let seed = 7;
	for (let i = 0; i < pixels.data.length; i += 4) {
		seed = (seed * 16807) % 2147483647;
		const speck = (seed / 2147483647 - 0.5) * 22;
		for (let c = 0; c < 3; c++) pixels.data[i + c] = must(pixels.data[i + c]) + speck;
	}
	g.putImageData(pixels, 0, 0);
	return sheet;
}

/** Screens of scroll the dissolve takes, at the start of a window. */
const TURN = 0.6;
/** How high in the screen a window starts to play, as the page above it is leaving. */
const LEAD = 0.35;

interface Chapter {
	scene: THREE.Scene;
	/** Sizes the planes; `bar` is what the header takes on top. */
	fit(width: number, height: number, bar: number): void;
	move(local: number): void;
}

/** A value the page is built to have. */
function must<T>(value: T | null | undefined): T {
	if (value === null || value === undefined) throw new Error('Missing part of the legend page');
	return value;
}

const root = must(document.querySelector<HTMLElement>('[data-legend]'));
const stage = must(root.querySelector<HTMLElement>('.stage'));
const canvas = must(stage.querySelector('canvas'));
const story = must(root.querySelector<HTMLElement>('[data-story]'));
const articles = [...root.querySelectorAll<HTMLElement>('[data-chapter]')];
const windows = articles.map((article) =>
	must(article.querySelector<HTMLElement>('[data-window]')),
);
const loader = document.querySelector<HTMLElement>('[data-loader]');
const papers = articles.map((article) => must(article.querySelector<HTMLElement>('.paper')));
const tiles = new Map<string, HTMLCanvasElement>();
const sheets = papers.map((paper) => {
	const color = getComputedStyle(paper).backgroundColor;
	const tile = tiles.get(color) ?? parchment(color);
	tiles.set(color, tile);
	paper.style.backgroundImage = `url(${tile.toDataURL()})`;
	return tile;
});
const lines = loader ? [...loader.querySelectorAll<SVGPathElement>('[data-line]')] : [];
const small = window.matchMedia('(max-width: 800px)').matches;

let loaded = 0;
let total = 1;
const image = async (src: string) => {
	const img = new Image();
	img.src = src;
	await img.decode();
	loaded += 1;
	lines.forEach((line, i) => {
		if (i < (loaded / total) * lines.length) line.style.strokeDashoffset = '0';
	});
	return img;
};

const texture = (img: HTMLImageElement, mipmaps = true) => {
	const map = new THREE.Texture(img);
	map.generateMipmaps = mipmaps;
	if (!mipmaps) map.minFilter = THREE.LinearFilter;
	map.anisotropy = 4;
	map.needsUpdate = true;
	return map;
};

function plane(scene: THREE.Scene, map: THREE.Texture, shade = 1) {
	const mesh = new THREE.Mesh(
		new THREE.PlaneGeometry(1, 1),
		new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false }),
	);
	mesh.material.color.setScalar(shade);
	mesh.renderOrder = scene.children.length;
	scene.add(mesh);
	const source = map.image as HTMLImageElement;
	const ratio = source.naturalWidth / source.naturalHeight;
	return {
		/** Center in pixels from the bottom left, with the height it is drawn at. */
		place(x: number, y: number, height: number) {
			mesh.position.set(x, y, 0);
			mesh.scale.set(height * ratio, height, 1);
		},
		cover: (width: number, height: number) => Math.max(height, width / ratio),
		contain: (width: number, height: number) => Math.min(height, width / ratio),
	};
}

const clamp = gsap.utils.clamp(0, 1);

/**
 * Her board and his: where the middle of each pair of shoes is (`dx`), how far under it the board
 * rides (`dy`) and its length, all as shares of the figure's height, and the tilt of the shoes.
 */
const STANCE = [
	{ dx: 0.034, dy: 0.43, length: 0.35, roll: -0.16 },
	{ dx: 0.011, dy: 0.4, length: 0.46, roll: 0.12 },
];

/** A painting that fills the screen, with the two skaters in front of it when they are given. */
function wide(back: THREE.Texture, people: THREE.Texture[] = []) {
	const scene = new THREE.Scene();
	const art = plane(scene, back);
	const figures = people.map((map) => plane(scene, map));
	let w = 1;
	let h = 1;
	let over = 0;
	/** Where each figure's board goes, in pixels from the bottom left. */
	const feet = STANCE.map(() => ({ x: 0, y: 0, length: 0 }));
	return {
		scene,
		feet,
		fit(width: number, height: number, bar: number) {
			w = width;
			h = height;
			over = bar;
		},
		move(local: number) {
			const drift = local - 0.5;
			art.place(
				w / 2 - drift * w * 0.015,
				h / 2 - drift * h * 0.03,
				art.cover(w, h) * (1.05 + local * 0.05),
			);
			const upright = w <= h;
			const size = upright
				? Math.min((h - over) * 0.85, w * 0.8)
				: Math.min((h - over) * 0.76, w * 0.4);
			const middle = (h - over) * (upright ? 0.5 : 0.52);
			// She is nearer than he is, so she travels further.
			figures.forEach((figure, i) => {
				const near = i === 0;
				const x = w * (upright ? (near ? 0.34 : 0.68) : near ? 0.58 : 0.82);
				const y = middle + (near ? 1 : -1) * size * 0.06 - drift * h * (near ? 0.16 : 0.08);
				const left = x + drift * w * (near ? -0.05 : 0.025);
				const tallness = size * (near ? 1 + local * 0.08 : 0.9 + local * 0.03);
				figure.place(left, y, tallness);
				const stance = must(STANCE[i]);
				Object.assign(must(feet[i]), {
					x: left + tallness * stance.dx,
					y: y - tallness * stance.dy,
					length: tallness * stance.length,
				});
			});
		},
	};
}

/** A tall painting over a dim copy of itself; `next` fades in over it between two film frames. */
function tall(map: THREE.Texture, backdrop: THREE.Texture, next?: THREE.Texture) {
	const scene = new THREE.Scene();
	const back = plane(scene, backdrop, 0.16);
	const art = plane(scene, map);
	const over = next && plane(scene, next);
	let w = 1;
	let h = 1;
	let box = { x: 0, y: 0, width: 1, height: 1 };
	return {
		scene,
		fit(width: number, height: number, bar: number) {
			w = width;
			h = height;
			const bottom = height * 0.03;
			const top = bar + height * 0.02;
			box = {
				x: width / 2,
				y: bottom + (height - bottom - top) / 2,
				width: width - 16,
				height: height - bottom - top,
			};
		},
		move(local: number) {
			back.place(w / 2, h / 2 - (local - 0.5) * h * 0.04, back.cover(w, h) * 1.08);
			const size = art.contain(box.width, box.height) * (0.96 + local * 0.04);
			art.place(box.x, box.y, size);
			over?.place(box.x, box.y, size);
		},
		/** How much of the next frame shows. */
		blend(amount: number) {
			const top = scene.children[2] as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
			top.material.opacity = amount;
		},
	};
}

/** The deck is 8 units long in board.ts. */
const DECK = 8;

/** Where a board is and how it is turned; `length` is its size on screen in pixels. */
interface Pose {
	x: number;
	y: number;
	length: number;
	yaw: number;
	pitch: number;
	roll: number;
}

const TAU = Math.PI * 2;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** The resting trick: nose turned a little, graphic facing us, as seen from under the leap. */
const REST = { yaw: -0.14, pitch: -0.92 };

/** The deck of each: her Guardian Angel and his Gargoyle, with where the figure sits in the art. */
const ART = [
	{ image: guardian, center: 0.54, zoom: 1.25 },
	{ image: gargoyle, center: 0.35, zoom: 1.06 },
];

/** A deck art with its figure turned to stand upright while the board lies flat. */
async function graphic({ image: art, center, zoom }: (typeof ART)[number]) {
	const source = new Image();
	source.src = art.src;
	await source.decode();
	const sheet = document.createElement('canvas');
	sheet.width = 256;
	sheet.height = 976;
	const g = must(sheet.getContext('2d'));
	g.drawImage(source, 0, 0, sheet.width, sheet.height);
	// A square around the figure, laid over the middle of the deck.
	const side = source.naturalWidth;
	const top = source.naturalHeight * center - side / 2;
	const out = sheet.width * zoom;
	g.transform(0, -1, -1, 0, sheet.width / 2, sheet.height / 2);
	g.drawImage(source, 0, top, side, side, -out / 2, -out / 2, out, out);
	return sheet.toDataURL('image/jpeg', 0.92);
}

/** Two of the home page's boards under a golden light, seen with one unit to the pixel. */
function skate(renderer: THREE.WebGLRenderer, onReady: () => void) {
	const token = (name: string) =>
		getComputedStyle(document.documentElement).getPropertyValue(name).trim();
	const scene = new THREE.Scene();
	const pmrem = new THREE.PMREMGenerator(renderer);
	const room = new RoomEnvironment();
	scene.environment = pmrem.fromScene(room, 0.04).texture;
	scene.environmentIntensity = 0.3;
	room.dispose();
	pmrem.dispose();

	// Gold from above and from the front, violet from behind to cut the edges out.
	const gold = '#ffd489';
	const moon = new THREE.DirectionalLight(gold, 2.4);
	moon.position.set(0.5, 1, 0.7);
	const glow = new THREE.DirectionalLight(gold, 1.7);
	glow.position.set(-0.3, -0.25, 1);
	const rim = new THREE.DirectionalLight(token('--color-violet-light'), 2.8);
	rim.position.set(-0.9, -0.2, -0.5);
	const back = new THREE.DirectionalLight(token('--color-violet'), 2.4);
	back.position.set(0.8, -0.7, -0.4);
	scene.add(moon, glow, rim, back);

	// One board for each of them: shapes are shared, the art is their own.
	let printed = 0;
	const boards = ART.map((art) => {
		// A deeper, dull lime, so the wheels take the gold instead of shining on their own.
		const board = createBoard('#7f8f35');
		board.group.traverse((part) => {
			if (!(part instanceof THREE.Mesh) || part.geometry.type !== 'LatheGeometry') return;
			const tire = part.material as THREE.MeshPhysicalMaterial;
			tire.roughness = 0.82;
			if (tire.clearcoat !== undefined) tire.clearcoat = 0;
		});
		void graphic(art).then((url) =>
			board.setArt(url, () => {
				printed += 1;
				if (printed === ART.length) onReady();
			}),
		);
		const flip = new THREE.Group();
		flip.add(board.group);
		const turn = new THREE.Group();
		turn.add(flip);
		scene.add(turn);
		return { turn, flip };
	});

	const camera = new THREE.PerspectiveCamera();
	const size = new THREE.Vector2();
	return (poses: Pose[]) => {
		renderer.getSize(size);
		const away = size.y * 2.5;
		camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(size.y / 2 / away));
		camera.aspect = size.x / size.y;
		camera.near = away / 4;
		camera.far = away * 3;
		camera.position.set(size.x / 2, size.y / 2, away);
		camera.updateProjectionMatrix();
		boards.forEach(({ turn, flip }, i) => {
			const pose = must(poses[i]);
			turn.position.set(pose.x, pose.y, 0);
			turn.scale.setScalar(pose.length / DECK);
			turn.rotation.set(0, pose.yaw, pose.roll, 'ZYX');
			flip.rotation.x = pose.pitch;
		});

		// Over the paintings, under the captions, with the colors converted only for the boards.
		renderer.autoClear = false;
		renderer.outputColorSpace = THREE.SRGBColorSpace;
		renderer.clearDepth();
		renderer.render(scene, camera);
		renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
		renderer.autoClear = true;
	};
}

async function start() {
	const renderer = new THREE.WebGLRenderer({
		canvas,
		powerPreference: 'low-power',
		antialias: true,
	});
	// The paintings go to the screen as they are, with no color conversion on the way.
	renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.setClearColor('#0c0a10');

	const frames = JSON.parse(must(root.dataset.frames)) as string[];
	const sources = articles.map((article) => {
		const art = article.dataset;
		return {
			id: art.chapter,
			src: must(small ? art.small : art.big),
			wide: art.wide === 'true',
			hold: Number(art.hold),
		};
	});
	const people = [
		must(root.dataset[small ? 'girlSmall' : 'girl']),
		must(root.dataset[small ? 'boySmall' : 'boy']),
	];
	const paintings = [...new Set(sources.filter((s) => s.id !== 'descida').map((s) => s.src))];
	total = paintings.length + people.length + frames.length;

	const maps = new Map(
		await Promise.all(paintings.map(async (src) => [src, texture(await image(src))] as const)),
	);
	const figures = await Promise.all(people.map(async (src) => texture(await image(src))));
	const film = await Promise.all(frames.map(image));
	// Two textures for the whole fall: the frame on screen and the one coming.
	const reel = texture(must(film[0]), false);
	const coming = texture(must(film[0]), false);
	const sill = texture(must(film.at(-1)), false);
	const show = (map: THREE.Texture, frame: number) => {
		const img = must(film[frame]);
		if (map.image === img) return;
		map.image = img;
		map.needsUpdate = true;
	};

	/** How far into its window each chapter is, from 0 to 1. */
	const progress = sources.map(() => ({ p: 0 }));
	/** The share of each window its dissolve takes; the first one has nothing before it. */
	const turns = sources.map((source, i) => (i ? TURN / (source.hold + LEAD) : 0));

	const fall = sources.findIndex((source) => source.id === 'descida');
	/** At rest the film eases onto a whole frame, so no double face stays on screen. */
	const rest = { amount: 0 };
	const roll = (chapter: ReturnType<typeof tall>) => {
		const share = must(turns[fall]);
		const at = clamp((must(progress[fall]).p - share) / (0.95 - share)) * (film.length - 1);
		const settled = at + (Math.round(at) - at) * rest.amount;
		const first = Math.floor(settled);
		show(reel, first);
		show(coming, Math.min(first + 1, film.length - 1));
		chapter.blend(smooth(clamp((settled - first - 0.3) / 0.4)));
	};

	let leaping: ReturnType<typeof wide> | undefined;
	let falling: ReturnType<typeof tall> | undefined;
	const chapters: Chapter[] = sources.map((source) => {
		if (source.id === 'descida') return (falling = tall(reel, sill, coming));
		if (source.id === 'tabua') return (leaping = wide(must(maps.get(source.src)), figures));
		if (source.wide) return wide(must(maps.get(source.src)));
		return tall(must(maps.get(source.src)), must(maps.get(source.src)));
	});

	const target = () => new THREE.WebGLRenderTarget(1, 1);
	const before = target();
	const after = target();
	const uniforms = {
		tOld: { value: before.texture },
		tNew: { value: after.texture },
		progress: { value: 0 },
		size: { value: new THREE.Vector2(1, 1) },
	};
	const veil = new THREE.Scene();
	const quad = new THREE.Mesh(
		new THREE.PlaneGeometry(2, 2),
		new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment }),
	);
	quad.frustumCulled = false;
	veil.add(quad);
	const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);

	/** One quad for whichever page edges are on screen, drawn over paintings and boards. */
	const sheetMaps = new Map(
		[...tiles.values()].map((tile) => {
			const map = new THREE.Texture(tile);
			map.wrapS = map.wrapT = THREE.RepeatWrapping;
			map.needsUpdate = true;
			return [tile, map] as const;
		}),
	);
	const page = {
		tile: { value: null as THREE.Texture | null },
		size: { value: new THREE.Vector2() },
		origin: { value: new THREE.Vector2() },
		ratio: { value: renderer.getPixelRatio() },
		edge: { value: 0 },
		side: { value: 1 },
		reach: { value: 1 },
	};
	const fringe = new THREE.Scene();
	const strip = new THREE.Mesh(
		new THREE.PlaneGeometry(2, 2),
		new THREE.ShaderMaterial({
			uniforms: page,
			vertexShader: vertex,
			fragmentShader: fringeFragment,
			transparent: true,
			depthTest: false,
		}),
	);
	strip.frustumCulled = false;
	fringe.add(strip);
	/** How far each page has grown into the painting above it, and drawn back from the one below. */
	const grown = papers.map(() => ({ p: 0 }));
	const gone = papers.map(() => ({ p: 0 }));
	const edges = () => {
		const frame = stage.getBoundingClientRect();
		const most = Math.min(frame.height * 0.24, 220);
		papers.forEach((paper, i) => {
			const box = paper.getBoundingClientRect();
			const ends = [
				{ edge: box.top - frame.top, side: 1, amount: must(grown[i]).p },
				{ edge: box.bottom - frame.top, side: -1, amount: 1 - must(gone[i]).p },
			];
			ends.forEach(({ edge, side, amount }, end) => {
				// The last page runs into the footer, not into a painting.
				if (end === 1 && i === papers.length - 1) return;
				if (edge < -most - 40 || edge > frame.height + most + 40) return;
				page.tile.value = must(sheetMaps.get(must(sheets[i])));
				page.origin.value.set(box.left - frame.left, box.top - frame.top);
				page.size.value.set(frame.width, frame.height);
				page.edge.value = edge;
				page.side.value = side;
				page.reach.value = 36 + amount * most;
				renderer.autoClear = false;
				renderer.render(fringe, camera);
				renderer.autoClear = true;
			});
		});
	};

	const leap = sources.findIndex((source) => source.id === 'tabua');

	/** Both boards at this point of the scroll, or nothing while they are out of the scene. */
	const pose = (time: number): Pose[] | undefined => {
		const { clientHeight: height } = stage;
		const p = must(progress[leap]).p;
		// They leave while the next painting comes in.
		const gone = clamp((progress[leap + 1]?.p ?? 0) / (must(turns[leap + 1]) * 0.8));
		if (p <= must(turns[leap]) * 0.7 || gone >= 1) return undefined;

		must(leaping).move(p);
		// Up from under the screen turning, and back down the same way.
		const below = 1 - smooth(clamp((p - must(turns[leap]) * 0.7) / 0.28));
		const out = smooth(gone);
		const away = Math.max(below, out);
		const spin = (out - below) * TAU;
		return must(leaping).feet.map((feet, i) => {
			// His trick starts a beat after hers.
			const trick = smooth(clamp((p - 0.52 - i * 0.1) / 0.3));
			const arc = Math.sin(trick * Math.PI);
			const bob = Math.sin(time / 620 + i * 2.1);
			const hers = i === 0;
			return {
				x: feet.x,
				// The board drops away from the feet while it turns, so it never crosses them.
				y: feet.y + feet.length * (bob * 0.025 - arc * 0.3) - away * height * 0.7,
				length: feet.length,
				// Hers: a kickflip with the nose up. His: a full shove-it with half a flip and back.
				yaw: REST.yaw + spin + (hers ? 0 : trick * TAU),
				pitch: REST.pitch + (hers ? trick * TAU : arc * Math.PI),
				roll: must(STANCE[i]).roll + Math.sin(time / 910 + i) * 0.02 + (hers ? arc * 0.22 : 0),
			};
		});
	};

	const paint = skate(renderer, () => draw());
	let frame = 0;
	let onScreen = true;
	// The float needs a clock, so the loop runs only while the board is in the scene and seen.
	const tick = () => {
		frame = 0;
		draw();
	};

	/** The windows on screen; with none, the paper covers everything and nothing is drawn. */
	const seen = new Set<Element>();
	const draw = () => {
		if (!seen.size) return;
		const current = Math.max(
			0,
			progress.findLastIndex(({ p }) => p > 0),
		);
		const p = must(progress[current]).p;
		const share = must(turns[current]);
		if (falling) roll(falling);
		if (p >= share) {
			const chapter = must(chapters[current]);
			chapter.move(p);
			renderer.setRenderTarget(null);
			renderer.render(chapter.scene, camera);
		} else {
			[must(chapters[current - 1]), must(chapters[current])].forEach((chapter, i) => {
				chapter.move(i ? p : 1);
				renderer.setRenderTarget(i ? after : before);
				renderer.render(chapter.scene, camera);
			});
			uniforms.progress.value = p / share;
			renderer.setRenderTarget(null);
			renderer.render(veil, camera);
		}
		const boards = pose(performance.now());
		if (boards) {
			paint(boards);
		}
		edges();
		if (boards && !frame && onScreen && !document.hidden) frame = requestAnimationFrame(tick);
	};
	// The edges follow the pages even when no tween is running.
	let scrolled = 0;
	window.addEventListener(
		'scroll',
		() => {
			scrolled ||= requestAnimationFrame(() => {
				scrolled = 0;
				draw();
			});
		},
		{ passive: true },
	);
	const stop = () => {
		cancelAnimationFrame(frame);
		frame = 0;
	};
	const wake = () => {
		stop();
		if (onScreen && !document.hidden) draw();
	};
	document.addEventListener('visibilitychange', wake);
	new IntersectionObserver(([entry]) => {
		onScreen = entry?.isIntersecting ?? true;
		wake();
	}).observe(stage);

	const windowsSeen = new IntersectionObserver((entries) => {
		entries.forEach((entry) => {
			if (entry.isIntersecting) seen.add(entry.target);
			else seen.delete(entry.target);
		});
		wake();
	});
	windows.forEach((element) => windowsSeen.observe(element));

	// The header floats over the scene, and so does the cookie notice until it is answered.
	const header = document.querySelector<HTMLElement>('header');
	const consent = document.querySelector<HTMLElement>('[data-consent]');
	const resize = () => {
		root.style.setProperty('--consent', `${consent?.offsetHeight ?? 0}px`);
		const { clientWidth: width, clientHeight: height } = stage;
		renderer.setSize(width, height, false);
		const pixels = renderer.getDrawingBufferSize(new THREE.Vector2());
		before.setSize(pixels.x, pixels.y);
		after.setSize(pixels.x, pixels.y);
		uniforms.size.value.copy(pixels);
		camera.right = width;
		camera.top = height;
		camera.updateProjectionMatrix();
		chapters.forEach((chapter) => chapter.fit(width, height, header?.offsetHeight ?? 0));
		draw();
	};

	root.classList.add('live');
	resize();
	progress.forEach((state, i) => {
		const falls = i === fall;
		gsap.to(state, {
			p: 1,
			ease: 'none',
			onUpdate: () => {
				if (falls) {
					gsap.killTweensOf(rest);
					rest.amount = 0;
				}
				draw();
			},
			scrollTrigger: {
				trigger: must(windows[i]),
				start: i ? `top ${LEAD * 100}%` : 'top top',
				end: 'bottom bottom',
				scrub: falls ? 1.5 : 1,
				invalidateOnRefresh: true,
				onScrubComplete: () => {
					if (falls) gsap.to(rest, { amount: 1, duration: 0.3, onUpdate: draw });
				},
			},
		});
	});
	// Painting to parchment and back: from the moment the edge comes in from below.
	const passage = (state: { p: number }, trigger: HTMLElement) =>
		gsap.to(state, {
			p: 1,
			ease: 'none',
			onUpdate: draw,
			scrollTrigger: { trigger, start: 'top 95%', end: 'top 35%', scrub: 0.6 },
		});
	papers.forEach((paper, i) => {
		passage(must(grown[i]), paper);
		const below = windows[i + 1];
		if (below) passage(must(gone[i]), below);
	});
	const watcher = new ResizeObserver(resize);
	watcher.observe(stage);
	if (consent) watcher.observe(consent);
	// Fonts and opened notes change the height of the pages, and with it where the windows are.
	let pending = 0;
	new ResizeObserver(() => {
		window.clearTimeout(pending);
		pending = window.setTimeout(() => ScrollTrigger.refresh(), 200);
	}).observe(story);
	canvas.addEventListener('webglcontextlost', () => {
		stop();
		onScreen = false;
		flat();
	});
}

/** Every chapter as a still picture with its text, one under the other. */
function flat() {
	ScrollTrigger.getAll().forEach((trigger) => trigger.kill(true));
	root.classList.remove('live');
	loader?.classList.add('done');
}

/** Without motion, the two boards lie still under the feet in the leap. */
async function still() {
	const art = must(root.querySelector<HTMLElement>('[data-chapter="tabua"] .art'));
	const [painting, ...people] = [...art.querySelectorAll('img')];
	await Promise.all(
		[must(painting), ...people].map((img) => {
			img.loading = 'eager';
			return img.decode();
		}),
	);
	const sheet = document.createElement('canvas');
	sheet.setAttribute('aria-hidden', 'true');
	sheet.style.cssText =
		'display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
	const renderer = new THREE.WebGLRenderer({ canvas: sheet, alpha: true, antialias: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	const { width, height } = must(painting).getBoundingClientRect();
	renderer.setSize(width, height, false);
	art.append(sheet);
	// The two go up a little, so their boards fit inside the picture.
	must(art.querySelector<HTMLElement>('.people')).style.transform = 'translateY(-9%)';
	let ready = false;
	const draw = () => {
		if (!ready) return;
		const frame = sheet.getBoundingClientRect();
		paint(
			people.map((person, i) => {
				const box = person.getBoundingClientRect();
				const stance = must(STANCE[i]);
				return {
					x: box.left - frame.left + box.width / 2 + box.height * stance.dx,
					y: frame.bottom - (box.top + box.height / 2) - box.height * (stance.dy - 0.03),
					length: box.height * stance.length * 0.85,
					...REST,
					roll: stance.roll,
				};
			}),
		);
	};
	const paint = skate(renderer, () => {
		ready = true;
		draw();
	});
	// A canvas drawn only once can come up empty: draw it again each time it gets into view.
	new IntersectionObserver(draw, { threshold: [0, 0.5, 1] }).observe(sheet);
}

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	flat();
	void still();
} else {
	start().then(() => loader?.classList.add('done'), flat);
}

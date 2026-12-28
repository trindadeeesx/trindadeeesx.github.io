/**
 * The legend's paintings on one canvas that stays behind the pages of paper. Each chapter has a
 * window in the page; scrolling through it plays that painting full screen, and the next page sweeps
 * up over it with a ragged edge of gold. Nothing runs while no window is on screen.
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

/** The parchment past its edge: torn by noise, with a gold line and gold grain. */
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
		gl_FragColor = vec4(color, max(solid, gold));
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

/** A point of a painting, as shares of its width and height from the top left. */
type Focus = [number, number];

interface Chapter {
	scene: THREE.Scene;
	/** Sizes the planes; `bar` is what the header takes on top. */
	fit(width: number, height: number, bar: number): void;
	move(local: number, time: number): void;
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
		/** Fills the screen like `object-fit: cover`, with `focus` as its `object-position`. */
		cover(width: number, height: number, [x, y]: Focus, zoom: number, dx: number, dy: number) {
			const tall = Math.max(height, width / ratio) * zoom;
			this.place(
				width / 2 + (0.5 - x) * (tall * ratio - width) + dx,
				height / 2 + (y - 0.5) * (tall - height) + dy,
				tall,
			);
		},
	};
}

const clamp = gsap.utils.clamp(0, 1);

/** Where the shoes are in one frame, in shares of the frame's height from its middle. */
interface Step {
	x: number;
	/** The soles, downwards. */
	y: number;
	roll: number;
	spread: number;
}

/** Finds the two lime shoes, the only bright green in the lower part of a frame. */
function shoes(img: HTMLImageElement): Step {
	const width = 160;
	const height = Math.round((width * img.naturalHeight) / img.naturalWidth);
	const sheet = document.createElement('canvas');
	sheet.width = width;
	sheet.height = height;
	const g = must(sheet.getContext('2d', { willReadFrequently: true }));
	g.drawImage(img, 0, 0, width, height);
	const { data } = g.getImageData(0, 0, width, height);
	const found: [number, number][] = [];
	for (let y = Math.round(height * 0.66); y < height; y++) {
		for (let x = 0; x < width; x++) {
			const at = (y * width + x) * 4;
			const [r, green, b, a] = [0, 1, 2, 3].map((c) => must(data[at + c])) as [
				number,
				number,
				number,
				number,
			];
			if (a > 200 && green > 55 && green >= r * 0.97 && green > b * 1.6) found.push([x, y]);
		}
	}
	if (!found.length) return { x: 0, y: 0.45, roll: 0, spread: 0.18 };
	const across = found.map(([x]) => x);
	const split = (Math.min(...across) + Math.max(...across)) / 2;
	const [left, right] = [found.filter(([x]) => x <= split), found.filter(([x]) => x > split)].map(
		(shoe) => {
			const points = shoe.length ? shoe : found;
			return {
				x: points.reduce((sum, [x]) => sum + x, 0) / points.length,
				y: Math.max(...points.map(([, y]) => y)),
			};
		},
	) as [{ x: number; y: number }, { x: number; y: number }];
	const roll = Math.atan2(left.y - right.y, Math.max(right.x - left.x, 1));
	return {
		x: ((left.x + right.x) / 2 - width / 2) / height,
		y: (left.y + right.y) / 2 / height - 0.5,
		roll: gsap.utils.clamp(-0.45, 0.45, roll),
		spread: (right.x - left.x) / height,
	};
}

/** How long each of the 32 frames stays: the videos last four seconds. */
const BEAT = 125;

/**
 * One of the two on a loop. It plays forth and back, as the videos do not end where they start, and
 * carries its board under the shoes of the frame on screen.
 */
function skater(first: HTMLImageElement, urls: string[], offset: number, board: number) {
	let frames = [first];
	let steps = [shoes(first)];
	const map = texture(first, false);
	let asked = false;
	return {
		map,
		ratio: first.naturalWidth / first.naturalHeight,
		board,
		/** Fetches the loop, once. */
		async load() {
			if (asked) return;
			asked = true;
			const all = await Promise.all(urls.map(image));
			const raw = all.map(shoes);
			// Each step leans on its neighbors, so the board does not tremble.
			steps = raw.map((step, i) => {
				const near = [raw[i - 1] ?? step, step, raw[i + 1] ?? step];
				const mean = (key: keyof Step) => near.reduce((sum, s) => sum + s[key], 0) / 3;
				return { x: mean('x'), y: mean('y'), roll: mean('roll'), spread: mean('spread') };
			});
			frames = all;
		},
		/** Shows the frame of this moment and tells where its shoes are. */
		play(time: number): Step {
			const cycle = Math.max(1, (frames.length - 1) * 2);
			const at = (Math.floor(time / BEAT) + offset) % cycle;
			const index = at < frames.length ? at : cycle - at;
			const img = must(frames[index]);
			if (map.image !== img) {
				map.image = img;
				map.needsUpdate = true;
			}
			return must(steps[index]);
		},
	};
}

type Skater = ReturnType<typeof skater>;

/**
 * A painting that fills the screen, with the two skaters floating in it when they are given. `pan`
 * is the sweep across it on a phone held upright, where only a slice of it fits.
 */
function painting(
	back: THREE.Texture,
	focus: Focus,
	{ people = [], pan }: { people?: Skater[]; pan?: [number, number] } = {},
) {
	const scene = new THREE.Scene();
	const art = plane(scene, back);
	const figures = people.map((person) => ({ person, plane: plane(scene, person.map) }));
	let w = 1;
	let h = 1;
	let over = 0;
	/** Where each figure's board goes, in pixels from the bottom left. */
	const feet = people.map(() => ({ x: 0, y: 0, length: 0, roll: 0 }));
	return {
		scene,
		feet,
		fit(width: number, height: number, bar: number) {
			w = width;
			h = height;
			over = bar;
		},
		move(local: number, time: number) {
			const drift = local - 0.5;
			const upright = w <= h;
			const at: Focus =
				upright && pan ? [pan[0] + (pan[1] - pan[0]) * smooth(local), focus[1]] : focus;
			art.cover(w, h, at, 1.03 + local * 0.04, -drift * w * 0.01, -drift * h * 0.015);
			// She is above him on a tall screen, and beside him on a wide one.
			figures.forEach(({ person, plane: figure }, i) => {
				const near = i === 0;
				const largest = upright
					? Math.min((h - over) * 0.36, (w * 0.76) / person.ratio)
					: Math.min((h - over) * 0.68, w * 0.3);
				const tallness = largest * (near ? 1 + local * 0.06 : 0.9 + local * 0.03);
				const x = w * (upright ? (near ? 0.44 : 0.6) : near ? 0.36 : 0.66);
				const y = upright ? (h - over) * (near ? 0.67 : 0.3) : (h - over) * (near ? 0.55 : 0.5);
				const left = x + drift * w * (upright ? 0 : near ? -0.03 : 0.02);
				const up = y - drift * h * (near ? 0.08 : 0.04);
				figure.place(left, up, tallness);
				const step = person.play(time);
				const length = tallness * Math.max(person.board, step.spread * 1.6);
				Object.assign(must(feet[i]), {
					x: left + tallness * step.x,
					// Under the soles: the graphic faces us, so half of the deck's width shows above its middle.
					y: up - tallness * step.y - length * 0.13,
					length,
					roll: step.roll,
				});
			});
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

	const sources = articles.map((article) => {
		const art = article.dataset;
		return {
			id: art.chapter,
			src: must(small ? art.small : art.big),
			focus: must(art.focus).split(' ').map(Number) as Focus,
			hold: Number(art.hold),
		};
	});
	const loops = (JSON.parse(must(root.dataset.people)) as string[][]).map((urls) =>
		small ? urls.map((url) => url.replace('/frame-', '/sm/frame-')) : urls,
	);
	const paintings = [...new Set(sources.map((s) => s.src))];
	total = paintings.length + loops.length;

	const maps = new Map(
		await Promise.all(paintings.map(async (src) => [src, texture(await image(src))] as const)),
	);
	// Only the first frame of each for now; the rest comes when the leap is near.
	const figures = await Promise.all(
		loops.map(async (urls, i) =>
			skater(await image(must(urls[0])), urls, i * 7, i === 0 ? 0.36 : 0.44),
		),
	);

	/** How far into its window each chapter is, from 0 to 1. */
	const progress = sources.map(() => ({ p: 0 }));

	let leaping: ReturnType<typeof painting> | undefined;
	const chapters: Chapter[] = sources.map(({ id, src, focus }) => {
		const map = must(maps.get(src));
		if (id === 'tabua') return (leaping = painting(map, focus, { people: figures }));
		return painting(map, focus, id === 'bando' ? { pan: [0.1, 0.9] } : {});
	});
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

	/** Both boards at this point of the scroll; `entered` is how much of the window has come in. */
	const pose = (time: number, entered: number): Pose[] => {
		const { clientHeight: height } = stage;
		const p = must(progress[leap]).p;
		must(leaping).move(p, time);
		// Up from under the screen turning as the painting comes in, and back down the same way.
		const away = 1 - smooth(clamp(entered));
		const spin = -away * TAU;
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
				roll: feet.roll + Math.sin(time / 910 + i) * 0.02 + (hers ? arc * 0.22 : 0),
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
		// The painting of the last window to come in; the one before is already under a full page.
		const view = stage.getBoundingClientRect();
		const tops = windows.map((element) => element.getBoundingClientRect().top - view.top);
		const current = Math.max(
			0,
			tops.findLastIndex((top) => top < view.height),
		);
		const now = performance.now();
		const chapter = must(chapters[current]);
		chapter.move(must(progress[current]).p, now);
		renderer.render(chapter.scene, camera);
		const boards = current === leap ? pose(now, 1 - must(tops[leap]) / view.height) : undefined;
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

	// The loops are fetched a screen and a half before the leap.
	const near = new IntersectionObserver(
		([entry]) => {
			if (!entry?.isIntersecting) return;
			near.disconnect();
			figures.forEach((figure) => void figure.load().then(draw));
		},
		{ rootMargin: '150% 0px' },
	);
	near.observe(must(windows[leap]));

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
		camera.right = width;
		camera.top = height;
		camera.updateProjectionMatrix();
		chapters.forEach((chapter) => chapter.fit(width, height, header?.offsetHeight ?? 0));
		draw();
	};

	root.classList.add('live');
	resize();
	progress.forEach((state, i) => {
		gsap.to(state, {
			p: 1,
			ease: 'none',
			onUpdate: draw,
			scrollTrigger: {
				trigger: must(windows[i]),
				start: 'top top',
				end: `+=${must(sources[i]).hold * 100}%`,
				scrub: 1.2,
				invalidateOnRefresh: true,
			},
		});
	});
	// Painting to parchment and back: from the moment the edge comes in from below.
	const passage = (state: { p: number }, trigger: HTMLElement) =>
		gsap.to(state, {
			p: 1,
			ease: 'none',
			onUpdate: draw,
			scrollTrigger: { trigger, start: 'top bottom', end: 'top top', scrub: 1.2 },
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
			people.map((person) => {
				const box = person.getBoundingClientRect();
				const step = shoes(person);
				const length = box.height * Math.max(0.36, step.spread * 1.6) * 0.9;
				return {
					x: box.left - frame.left + box.width / 2 + box.height * step.x,
					y: frame.bottom - box.top - box.height * (0.5 + step.y) - length * 0.13,
					length,
					...REST,
					roll: step.roll,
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

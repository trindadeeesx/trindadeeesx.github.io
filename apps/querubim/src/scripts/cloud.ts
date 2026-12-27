/**
 * The legend told with one cloud of points. The same points are the cathedral, then the two
 * riders inside it, then the winged painting: only their homes change, on the graphics card.
 * Depth is worked out here from the flat art, so the camera can walk into it.
 */
import { lite } from './device';

const COUNT = lite ? 70_000 : 190_000;
const FOCAL = 2;
const WALK = 1.5;
const STRIDE = 6; // x, y, z, r, g, b

const root = document.querySelector<HTMLElement>('[data-cloud]');
const canvas = root?.querySelector('canvas');
const loader = document.querySelector<HTMLElement>('[data-loader]');

const vertex = `
attribute vec3 a; attribute vec3 ca;
attribute vec3 b; attribute vec3 cb;
attribute vec3 c; attribute vec3 cc;
attribute vec4 seed;
uniform float form, riders, finale, walk, aspect, time, height;
uniform vec2 look, size;
varying vec3 paint;
float part(float t, float order) { return smoothstep(0.0, 1.0, clamp(t * 1.35 - order * 0.35, 0.0, 1.0)); }
void main() {
	float arrive = part(form, seed.x);
	float turn = part(riders, seed.y);
	float last = part(finale, seed.z);
	vec3 far = vec3((seed.x - 0.5) * 9.0, (seed.y - 0.5) * 7.0, -2.0 - seed.z * 9.0);
	vec3 p = mix(far, a, arrive);
	vec3 color = mix(ca, cb, turn);
	// Points that change place lift off in a curl; the ones that stay keep still.
	float moving = step(0.01, distance(a, b));
	float air = sin(turn * 3.14159) * moving;
	p = mix(p, b, turn);
	p.x += sin(seed.w * 6.28 + time) * air * 0.1;
	p.y += cos(seed.z * 6.28 + time * 0.8) * air * 0.1;
	// The last turn passes through a ring of sparks.
	float ring = smoothstep(0.0, 0.85, sin(finale * 3.14159));
	float angle = seed.w * 6.28318 + time * 0.5 + finale * 4.0;
	float radius = min(aspect, 1.0) * (0.62 + seed.x * seed.x * seed.x * 0.34);
	p = mix(p, c, last);
	p = mix(p, vec3(cos(angle) * radius, sin(angle) * radius, -(${WALK.toFixed(1)} + 2.0) - (seed.y - 0.5) * 0.4), ring * 0.97);
	color *= 1.0 - 0.45 * riders * (1.0 - moving);
	color = mix(color, cc, last);
	color = mix(color, vec3(0.75, 0.62, 1.0), ring * step(0.6, seed.y));
	p.xy -= look * (0.12 + 0.02 * sin(time * 0.6));
	float depth = -p.z - walk;
	float px = mix(size.x, size.y, last);
	gl_PointSize = clamp(px * height * 0.5 * (-p.z) / max(depth, 0.1), 1.0, 22.0) * (1.0 + ring * step(0.97, seed.z) * 2.0);
	float w = depth;
	gl_Position = vec4(p.x * ${FOCAL.toFixed(1)} / aspect, p.y * ${FOCAL.toFixed(1)}, (depth / 14.0 * 2.0 - 1.0) * w, w);
	paint = color * (1.0 + 0.12 * sin(time * 2.0 + seed.w * 40.0) * step(0.93, seed.x));
}`;

const fragment = `
precision mediump float;
varying vec3 paint;
void main() {
	vec2 d = gl_PointCoord - 0.5;
	if (dot(d, d) > 0.25) discard;
	gl_FragColor = vec4(paint, 1.0);
}`;

const smooth = (from: number, to: number, value: number) => {
	const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
	return t * t * (3 - 2 * t);
};

/** Random but repeatable, so a rebuilt cloud looks the same. */
function random(seed: number) {
	let state = seed;
	return () => {
		state = (state * 16807) % 2147483647;
		return state / 2147483647;
	};
}

function load(src: string) {
	return new Promise<HTMLImageElement>((resolve, reject) => {
		const image = new Image();
		image.onload = () => {
			resolve(image);
		};
		image.onerror = () => {
			reject(new Error(src));
		};
		image.src = src;
	});
}

function pixels(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void) {
	const sheet = document.createElement('canvas');
	sheet.width = width;
	sheet.height = height;
	const context = sheet.getContext('2d', { willReadFrequently: true });
	if (!context) throw new Error('2d');
	draw(context);
	return context.getImageData(0, 0, width, height).data;
}

/** How far each opaque pixel is from the edge of its cut-out, to round it out. */
function inside(data: Uint8ClampedArray, width: number, height: number) {
	const far = new Float32Array(width * height);
	for (let i = 0; i < far.length; i++) far[i] = (data[i * 4 + 3] ?? 0) > 128 ? 1e4 : 0;
	const pull = (i: number, j: number) => {
		far[i] = Math.min(far[i] ?? 0, (far[j] ?? 0) + 1);
	};
	for (let y = 1; y < height; y++) {
		for (let x = 1; x < width; x++) {
			pull(y * width + x, y * width + x - 1);
			pull(y * width + x, (y - 1) * width + x);
		}
	}
	for (let y = height - 2; y >= 0; y--) {
		for (let x = width - 2; x >= 0; x--) {
			pull(y * width + x, y * width + x + 1);
			pull(y * width + x, (y + 1) * width + x);
		}
	}
	return far;
}

interface Art {
	hall: HTMLImageElement;
	girl: HTMLImageElement;
	boy: HTMLImageElement;
	angel: HTMLImageElement;
}

function build(art: Art, aspect: number) {
	const data = new Float32Array(COUNT * (STRIDE * 3 + 4));
	const rand = random(7);
	const each = STRIDE * 3 + 4;
	const put = (
		i: number,
		slot: number,
		sx: number,
		sy: number,
		z: number,
		rgb: number[],
		ahead = 0,
	) => {
		const at = i * each + slot * STRIDE;
		data[at] = (sx * z) / FOCAL;
		data[at + 1] = (sy * z) / FOCAL;
		data[at + 2] = -(z + ahead);
		for (let k = 0; k < 3; k++) data[at + 3 + k] = (rgb[k] ?? 0) / 255;
	};
	const pick = (source: Uint8ClampedArray, i: number) => [
		source[i * 4] ?? 0,
		source[i * 4 + 1] ?? 0,
		source[i * 4 + 2] ?? 0,
	];

	// The cathedral: a corridor around its vanishing point, the further in the deeper.
	const cols = Math.ceil(Math.sqrt(COUNT * aspect));
	const rows = Math.ceil(COUNT / cols);
	const { hall } = art;
	const hallData = pixels(cols, rows, (context) => {
		const wide = Math.max(cols, (rows * hall.width) / hall.height);
		const tall = Math.max(rows, (cols * hall.height) / hall.width);
		context.drawImage(hall, (cols - wide) / 2, (rows - tall) / 2, wide, tall);
	});
	for (let i = 0; i < COUNT; i++) {
		const col = i % cols;
		const row = Math.floor(i / cols);
		const u = (col + 0.2 + rand() * 0.6) / cols;
		const v = (row + 0.2 + rand() * 0.6) / rows;
		const r = Math.max(Math.abs(u - 0.5) / 0.5, Math.abs(v - 0.56) / 0.5);
		const rgb = pick(hallData, row * cols + col);
		const light = ((rgb[0] ?? 0) + (rgb[1] ?? 0) + (rgb[2] ?? 0)) / 765;
		const z = Math.min(8, 2 / Math.max(r, 0.2)) - light * 0.25;
		const sx = (u * 2 - 1) * aspect * 1.12;
		const sy = (1 - v * 2) * 1.12;
		put(i, 0, sx, sy, z, rgb);
		put(i, 1, sx, sy, z, rgb);
		for (let k = 0; k < 4; k++) data[i * each + STRIDE * 3 + k] = rand();
	}

	// The riders: about half the points leave the walls and become the two of them.
	const tall = 420;
	const wide = Math.round(tall * aspect);
	const upright = aspect < 1;
	const place = (
		context: CanvasRenderingContext2D,
		image: HTMLImageElement,
		x: number,
		y: number,
	) => {
		const h = tall * (upright ? 0.46 : 0.74);
		const w = (h * image.width) / image.height;
		const fit = Math.min(1, (wide * (upright ? 0.82 : 0.44)) / w);
		context.drawImage(image, wide * x - (w * fit) / 2, tall * y - (h * fit) / 2, w * fit, h * fit);
	};
	const cut = pixels(wide, tall, (context) => {
		place(context, art.girl, upright ? 0.43 : 0.3, upright ? 0.31 : 0.52);
		place(context, art.boy, upright ? 0.57 : 0.72, upright ? 0.69 : 0.55);
	});
	const round = inside(cut, wide, tall);
	const solid: number[] = [];
	for (let i = 0; i < wide * tall; i++) if ((cut[i * 4 + 3] ?? 0) > 128) solid.push(i);
	const share = Math.min(Math.floor(COUNT * 0.55), solid.length * 2);
	const step = COUNT / share;
	for (let n = 0; n < share; n++) {
		const i = Math.floor(n * step);
		const spot = solid[Math.floor((n / share) * solid.length)] ?? 0;
		const x = (spot % wide) + rand();
		const y = Math.floor(spot / wide) + rand();
		const bulge = Math.sqrt(Math.min(round[spot] ?? 0, 36)) / 6;
		const sx = ((x / wide) * 2 - 1) * aspect;
		const sy = 1 - (y / tall) * 2;
		put(i, 1, sx, sy, 2 - bulge * 0.3, pick(cut, spot), WALK);
	}

	// The winged painting, every point of it.
	const { angel } = art;
	const shape = angel.width / angel.height;
	const h = Math.min(1.7, (aspect * 1.85) / shape);
	const w = h * shape;
	const across = Math.ceil(Math.sqrt(COUNT * shape));
	const down = Math.ceil(COUNT / across);
	const paint = pixels(across, down, (context) => {
		context.drawImage(angel, 0, 0, across, down);
	});
	for (let i = 0; i < COUNT; i++) {
		// A large prime step scatters who goes where, so the turn is a swarm and not a slide.
		const j = (i * 99991) % COUNT;
		const col = j % across;
		const row = Math.floor(j / across);
		const rgb = pick(paint, row * across + col);
		const light = ((rgb[0] ?? 0) + (rgb[1] ?? 0) + (rgb[2] ?? 0)) / 765;
		const sx = (((col + 0.5) / across) * 2 - 1) * w;
		const sy = (1 - ((row + 0.5) / down) * 2) * h + (upright ? 0.16 : 0);
		put(i, 2, sx, sy, 2 - light * 0.18, rgb, WALK);
	}

	const spacing = Math.sqrt((4 * aspect * 1.25) / COUNT);
	const finale = Math.sqrt((4 * w * h) / COUNT);
	return { data, size: [spacing * 1.85, finale * 1.55] as const };
}

function compile(gl: WebGLRenderingContext) {
	const program = gl.createProgram();
	for (const [type, source] of [
		[gl.VERTEX_SHADER, vertex],
		[gl.FRAGMENT_SHADER, fragment],
	] as const) {
		const shader = gl.createShader(type);
		if (!shader) return null;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
	gl.useProgram(program);
	return program;
}

async function start(root: HTMLElement, canvas: HTMLCanvasElement) {
	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const lines = [...(loader?.querySelectorAll<SVGElement>('[data-line]') ?? [])];
	const drawn = (share: number) => {
		for (const line of lines) line.style.strokeDashoffset = String(1 - share);
	};
	const give = () => {
		root.classList.add('flat');
		loader?.classList.add('done');
	};

	const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
	const program = gl && compile(gl);
	if (!gl || !program) {
		give();
		return;
	}

	drawn(0.08);
	let ready = 0;
	const names = ['hall', 'girl', 'boy', 'angel'] as const;
	const images = await Promise.all(
		names.map(async (name) => {
			const image = await load(root.dataset[name] ?? '');
			drawn(0.08 + (++ready / names.length) * 0.77);
			return image;
		}),
	).catch(() => null);
	if (!images) {
		give();
		return;
	}
	const [hall, girl, boy, angel] = images as [
		HTMLImageElement,
		HTMLImageElement,
		HTMLImageElement,
		HTMLImageElement,
	];

	const buffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
	const bytes = (STRIDE * 3 + 4) * 4;
	['a', 'ca', 'b', 'cb', 'c', 'cc', 'seed'].forEach((name, index) => {
		const at = gl.getAttribLocation(program, name);
		gl.enableVertexAttribArray(at);
		gl.vertexAttribPointer(at, index === 6 ? 4 : 3, gl.FLOAT, false, bytes, index * 12);
	});
	gl.enable(gl.DEPTH_TEST);
	gl.clearColor(0.047, 0.039, 0.063, 1);
	const uniform = (name: string) => gl.getUniformLocation(program, name);
	const u = {
		form: uniform('form'),
		riders: uniform('riders'),
		finale: uniform('finale'),
		walk: uniform('walk'),
		aspect: uniform('aspect'),
		time: uniform('time'),
		height: uniform('height'),
		look: uniform('look'),
		size: uniform('size'),
	};

	let aspect = 1;
	const fit = () => {
		const ratio = Math.min(devicePixelRatio, lite ? 1.4 : 1.75);
		const width = Math.round(canvas.clientWidth * ratio);
		const height = Math.round(canvas.clientHeight * ratio);
		if (width === canvas.width && height === canvas.height) return;
		const next = width / height;
		canvas.width = width;
		canvas.height = height;
		gl.viewport(0, 0, width, height);
		// A phone's address bar changes the height a little: only a real turn rebuilds.
		if (Math.abs(next - aspect) / aspect > 0.2) {
			aspect = next;
			const cloud = build({ hall, girl, boy, angel }, aspect);
			gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
			gl.uniform2f(u.size, cloud.size[0], cloud.size[1]);
		}
		gl.uniform1f(u.aspect, width / height);
		gl.uniform1f(u.height, height);
	};
	aspect = 1e-6;
	fit();
	drawn(1);

	const pointer = { x: 0, y: 0 };
	addEventListener('pointermove', (event) => {
		pointer.x = event.clientX / innerWidth - 0.5;
		pointer.y = 0.5 - event.clientY / innerHeight;
	});

	const captions = [...root.querySelectorAll<HTMLElement>('[data-caption]')];
	const windows: [number, number][] = [
		[-1, 0.16],
		[0.4, 0.62],
		[0.86, 2],
	];
	const look = { x: 0, y: 0 };
	let began = 0;
	let shown = 0;
	let visible = true;
	new IntersectionObserver(([entry]) => {
		visible = entry?.isIntersecting ?? true;
	}).observe(root);

	const frame = (now: number) => {
		requestAnimationFrame(frame);
		if (!visible) return;
		began ||= now;
		fit();
		const box = root.getBoundingClientRect();
		const goal = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
		shown += (goal - shown) * (still ? 1 : 0.1);
		look.x += (pointer.x - look.x) * 0.05;
		look.y += (pointer.y - look.y) * 0.05;
		const time = still ? 0 : now / 1000;
		gl.uniform1f(u.form, still ? 1 : Math.min(1, (now - began) / 2600));
		gl.uniform1f(u.walk, smooth(0.02, 0.45, shown) * WALK);
		gl.uniform1f(u.riders, smooth(0.2, 0.46, shown));
		gl.uniform1f(u.finale, smooth(0.64, 0.88, shown));
		gl.uniform1f(u.time, time);
		gl.uniform2f(u.look, still ? 0 : look.x + Math.sin(time * 0.35) * 0.35, still ? 0 : look.y);
		captions.forEach((caption, index) => {
			const [from, to] = windows[index] ?? [0, 0];
			caption.classList.toggle('on', shown >= from && shown <= to);
		});
		gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
		gl.drawArrays(gl.POINTS, 0, COUNT);
		loader?.classList.add('done');
	};
	requestAnimationFrame(frame);
}

if (root && canvas) void start(root, canvas);

/**
 * The city lights: one canvas behind the home page. The page tells it how far along the night is
 * (`state`) and it draws that moment. Nothing here knows about scrolling, and nothing touches the
 * layout, so the frame cost is a few hundred small rectangles.
 */
import {
	camera,
	city,
	cutFence,
	cutOf,
	fence,
	gather,
	horizonOf,
	house,
	lensOf,
	patrol,
	patrolRoute,
	seeded,
	skyline,
	type Box,
	type Light,
	type Point,
	type View,
} from './shapes';

/** The shapes in the order the page goes through them. `state.shape` 2.5 is halfway to the next. */
const SHAPES = [city, house, camera, fence, patrol, fence, cutFence, gather, city];
const SENSOR = 1;
const CAMERA = 2;
const PATROL = 4;
export const DAWN = SHAPES.length - 1;

export interface NightState {
	/** Position along SHAPES. */
	shape: number;
	/** 0 to 1: the tension at 2h47, when everything but the cut goes dark. */
	alert: number;
	/** 0 to 1: from night to morning. */
	dawn: number;
}

interface Particle {
	/** When it leaves during a morph, 0 to 1. */
	delay: number;
	/** How far it swings off the straight line. */
	swing: number;
	phase: number;
	/** When it goes on at the start and off at dawn, 0 to 1. */
	order: number;
	tone: 0 | 1;
}

type Rgb = [number, number, number];
const TONES: [string, string] = ['#ffe2b0', '#fff6e6'];
const SIGNAL = '#ff7a1a';
const SKY: Record<'dusk' | 'night' | 'alert' | 'dawn', { top: Rgb; low: Rgb; sea: Rgb }> = {
	dusk: { top: [18, 38, 31], low: [30, 50, 40], sea: [10, 24, 19] },
	night: { top: [12, 27, 22], low: [18, 38, 31], sea: [12, 27, 22] },
	alert: { top: [5, 11, 9], low: [8, 17, 14], sea: [5, 11, 9] },
	dawn: { top: [226, 237, 232], low: [255, 226, 196], sea: [255, 255, 255] },
};
const TOWER_NIGHT: Rgb = [9, 20, 16];
const TOWER_DAY: Rgb = [186, 204, 195];
const IGNITION = 1500;

const clamp = (value: number): number => Math.min(1, Math.max(0, value));
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [
	mix(a[0], b[0], t),
	mix(a[1], b[1], t),
	mix(a[2], b[2], t),
];
const css = ([r, g, b]: Rgb): string => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`;
const easeInOut = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** How present a shape is: 1 while it is on screen, 0 from the next one on. */
const presence = (shape: number, index: number): number => clamp(1 - Math.abs(shape - index) * 1.6);

/** The soft light around a window, drawn once and stamped on the bright ones. */
function halo(color: string): HTMLCanvasElement {
	const sprite = document.createElement('canvas');
	sprite.width = sprite.height = 32;
	const context = sprite.getContext('2d');
	if (context) {
		const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
		gradient.addColorStop(0, `rgb(${color} / 0.55)`);
		gradient.addColorStop(0.4, `rgb(${color} / 0.16)`);
		gradient.addColorStop(1, `rgb(${color} / 0)`);
		context.fillStyle = gradient;
		context.fillRect(0, 0, 32, 32);
	}
	return sprite;
}

export class CityLights {
	readonly state: NightState = { shape: 0, alert: 0, dawn: 0 };
	private readonly context: CanvasRenderingContext2D;
	private view: View = {
		width: 0,
		height: 0,
		stage: { x: 0, y: 0, w: 0, h: 0 },
		unit: 4,
		count: 0,
	};
	private particles: Particle[] = [];
	/** Built the first time each one is needed, so the page load only pays for the city. */
	private built = new Map<number, Light[]>();
	private drawn = -1;
	private towers: Box[] = [];
	private route: Point[] = [];
	private readonly glow = halo('255 214 150');
	private readonly signalGlow = halo('255 122 26');
	/** Share of the lights that get a halo: fewer on phones. */
	private glowing = 1;
	private skipped = false;
	private last = 0;
	private average = 16;
	private frame = 0;
	private visible = true;
	private readonly started = performance.now();
	/** The lookout's beam: follows the mouse, or sweeps the coast by itself. */
	private readonly beam = { x: 0, y: 0, goalX: 0, goalY: 0, held: false };

	constructor(
		private readonly canvas: HTMLCanvasElement,
		/** False for visitors who ask for less motion: shapes change, but nothing travels. */
		private readonly animated: boolean,
	) {
		const context = canvas.getContext('2d', { alpha: false });
		if (!context) throw new Error('No 2d canvas');
		this.context = context;
		new ResizeObserver(() => this.resize()).observe(canvas);
		new IntersectionObserver((entries) => {
			this.visible = entries.some((entry) => entry.isIntersecting);
			this.wake();
		}).observe(canvas);
		if (animated && matchMedia('(hover: hover) and (pointer: fine)').matches) {
			window.addEventListener('pointermove', (event) => this.aim(event), { passive: true });
			document.addEventListener('pointerleave', () => (this.beam.held = false));
		}
	}

	private shapeAt(index: number): Light[] {
		const ready = this.built.get(index);
		if (ready) return ready;
		const lights = (SHAPES[index] ?? city)(this.view);
		this.built.set(index, lights);
		return lights;
	}

	/** Draws the current state, and keeps going while there is something moving. */
	wake(): void {
		if (!this.frame) this.frame = requestAnimationFrame((now) => this.tick(now));
	}

	private tick(now: number): void {
		this.frame = 0;
		if (!this.visible) {
			this.last = 0;
			return;
		}
		this.pace(now);
		// Standing still, a phone only needs half the frames for a twinkle.
		const resting = this.view.count < 1000 && this.drawn === this.state.shape;
		this.drawn = this.state.shape;
		this.skipped = resting && !this.skipped;
		if (this.skipped) {
			this.wake();
			return;
		}
		this.draw(now);
		if (this.animated) this.wake();
	}

	/** On a machine that can't keep up, gives up the halos first: they cost the most. */
	private pace(now: number): void {
		const took = now - this.last;
		this.last = now;
		if (took > 200) return;
		this.average += (took - this.average) * 0.05;
		if (this.average > 21 && this.glowing > 0) {
			this.glowing = this.glowing > 0.2 ? this.glowing / 2 : 0;
			this.average = 16;
		}
	}

	private aim(event: PointerEvent): void {
		const box = this.canvas.getBoundingClientRect();
		this.beam.goalX = event.clientX - box.left;
		this.beam.goalY = event.clientY - box.top;
		this.beam.held = true;
	}

	private resize(): void {
		const width = this.canvas.clientWidth;
		const height = this.canvas.clientHeight;
		if (!width || !height) return;
		const small = width < 900;
		const ratio = Math.min(devicePixelRatio, small ? 1.75 : 2);
		this.canvas.width = Math.round(width * ratio);
		this.canvas.height = Math.round(height * ratio);
		this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
		// Beside the text on wide screens, above it on phones.
		const stage = small
			? { x: width * 0.08, y: height * 0.05, w: width * 0.84, h: height * 0.42 }
			: { x: width * 0.47, y: height * 0.1, w: width * 0.46, h: height * 0.72 };
		const count = small ? 620 : 1700;
		this.view = { width, height, stage, count, unit: small ? 3 : Math.max(3.6, width / 320) };
		this.glowing = small ? 0.4 : 1;
		this.towers = skyline(this.view);
		this.route = patrolRoute(this.view);
		this.built.clear();
		const random = seeded(5);
		this.particles = Array.from({ length: count }, (_, index) => ({
			delay: random() * 0.55 + (index / count) * 0.45,
			swing: (random() - 0.5) * (small ? 60 : 150),
			phase: random() * Math.PI * 2,
			order: random(),
			tone: random() < 0.65 ? 0 : 1,
		}));
		this.beam.x = this.beam.goalX = width * 0.7;
		this.beam.y = this.beam.goalY = horizonOf(this.view) - height * 0.1;
		this.draw(performance.now());
		this.wake();
	}

	private draw(now: number): void {
		const { width, height, unit, stage } = this.view;
		const { context, state } = this;
		const shape = this.animated ? state.shape : Math.round(state.shape);
		const time = this.animated ? now / 1000 : 0;
		const dawn = clamp(state.dawn);
		const inCity = Math.max(presence(shape, 0), presence(shape, DAWN));
		const alert = clamp(state.alert);

		this.drawSky(shape, dawn, alert, inCity);

		const from = Math.min(SHAPES.length - 1, Math.floor(shape));
		const travel = shape - from;
		const sweep = Math.sin(time * 0.7) * 0.13 * presence(shape, CAMERA);
		const cos = Math.cos(sweep);
		const sin = Math.sin(sweep);
		const lens = lensOf(this.view);
		const blink = 0.5 + 0.5 * Math.sin(time * 7);
		const sensor = presence(shape, SENSOR);
		const pulse = ((time * 0.45) % 1.3) * (stage.w * 1.2) + stage.x - stage.w * 0.1;
		const ignition = this.animated ? (now - this.started) / IGNITION : 2;
		this.moveBeam(time);
		const reach = Math.min(width, height) * 0.27;

		let painted = '';

		const leaving = this.shapeAt(from);
		const arriving = travel > 0 ? this.shapeAt(from + 1) : leaving;
		for (const [index, particle] of this.particles.entries()) {
			const start = leaving[index];
			if (!start) continue;
			const end = arriving[index] ?? start;
			const t = easeInOut(clamp(travel * 1.6 - particle.delay * 0.6));
			const swing = Math.sin(t * Math.PI) * particle.swing;
			let x = mix(start.x, end.x, t) + swing * 0.5;
			let y = mix(start.y, end.y, t) - Math.abs(swing) * 0.6;
			const role = t < 0.5 ? start.role : end.role;
			let alpha = mix(start.alpha, end.alpha, t);
			let orange = false;

			if (role === 'camera') {
				const dx = x - lens.x;
				const dy = y - lens.y;
				x = lens.x + dx * cos - dy * sin;
				y = lens.y + dx * sin + dy * cos;
			} else if (role === 'sensor') {
				orange = true;
				alpha *= mix(1, 0.25 + 0.75 * blink, sensor);
			} else if (role === 'wire') {
				const distance = Math.abs(x - pulse);
				alpha *= 0.5 + 0.5 * clamp(1 - distance / (stage.w * 0.16));
			} else if (role === 'cut') {
				orange = true;
			}

			if (!orange) {
				const twinkle = 0.86 + 0.14 * Math.sin(time * 1.3 + particle.phase);
				const lit = clamp(1 - Math.sqrt((x - this.beam.x) ** 2 + (y - this.beam.y) ** 2) / reach);
				// The beam matters over the city; over the other shapes it only warms the lights.
				alpha *= twinkle * mix(mix(0.85, 1.1, lit), mix(0.55, 1.5, lit), inCity * (1 - dawn));
				alpha *= 1 - 0.72 * alert * (shape < 6.6 ? 1 : 1 - clamp((shape - 6.6) * 2.5));
			}
			// One by one: on when the page opens, off when the day comes.
			alpha *= clamp((ignition - particle.order) * 6);
			alpha *= clamp((1 - particle.order - dawn * 1.25) * 6 + 1);
			if (alpha < 0.02) continue;

			const w = mix(start.w, end.w, t);
			const h = mix(start.h, end.h, t);
			context.globalAlpha = Math.min(1, alpha);
			const color = orange ? SIGNAL : TONES[particle.tone];
			if (color !== painted) context.fillStyle = painted = color;
			context.fillRect(x - w / 2, y - h / 2, w, h);
			if (alpha > 0.5 && dawn < 0.6 && particle.order < this.glowing) {
				context.globalAlpha = Math.min(0.5, (alpha - 0.5) * 0.7) * (1 - dawn);
				const halo = unit * 6.5;
				context.drawImage(
					orange ? this.signalGlow : this.glow,
					x - halo / 2,
					y - halo / 2,
					halo,
					halo,
				);
			}
		}
		context.globalAlpha = 1;
		this.drawPatrol(time, presence(shape, PATROL), unit);
	}

	/** Sky, sea, the sun of the last scene, and the buildings the lights belong to. */
	private drawSky(shape: number, dawn: number, alert: number, inCity: number): void {
		const { context } = this;
		const { width, height, unit } = this.view;
		const horizon = horizonOf(this.view);
		const dusk = clamp(1 - shape);
		const sunset = dusk * inCity;
		const tint = (key: 'top' | 'low' | 'sea'): Rgb => {
			const night = mixRgb(SKY.night[key], SKY.dusk[key], dusk);
			return mixRgb(mixRgb(night, SKY.alert[key], alert), SKY.dawn[key], dawn);
		};
		const sky = context.createLinearGradient(0, 0, 0, horizon);
		sky.addColorStop(0, css(tint('top')));
		sky.addColorStop(1, css(tint('low')));
		context.fillStyle = sky;
		context.fillRect(0, 0, width, horizon + 1);
		// Away from the coast there is no horizon: the sea takes the color of the sky.
		context.fillStyle = css(mixRgb(tint('low'), tint('sea'), inCity));
		context.fillRect(0, horizon, width, height - horizon);

		if (sunset > 0 && dawn === 0) {
			// The last of the sun, behind the tallest buildings.
			const glow = context.createRadialGradient(0, 0, 0, 0, 0, 1);
			glow.addColorStop(0, `rgb(255 122 26 / ${0.55 * sunset})`);
			glow.addColorStop(0.35, `rgb(255 122 26 / ${0.2 * sunset})`);
			glow.addColorStop(1, 'rgb(255 122 26 / 0)');
			context.save();
			context.beginPath();
			context.rect(0, 0, width, horizon);
			context.clip();
			context.translate(width * 0.74, horizon);
			context.scale(width * 0.62, height * 0.42);
			context.fillStyle = glow;
			context.fillRect(-2, -1, 4, 1);
			context.restore();
		}
		if (alert > 0.01) {
			const cut = cutOf(this.view);
			const glow = context.createRadialGradient(cut.x, cut.y, 0, cut.x, cut.y, width * 0.3);
			glow.addColorStop(0, `rgb(255 122 26 / ${0.2 * alert})`);
			glow.addColorStop(1, 'rgb(255 122 26 / 0)');
			context.fillStyle = glow;
			context.fillRect(0, 0, width, height);
		}
		if (dawn > 0.05 && inCity > 0) {
			const radius = Math.min(width, height) * 0.12;
			context.save();
			context.beginPath();
			context.rect(0, 0, width, horizon);
			context.clip();
			context.fillStyle = SIGNAL;
			context.beginPath();
			const y = horizon + radius * 1.1 - dawn * (height * 0.3 + radius);
			context.arc(width * 0.72, y, radius, 0, Math.PI * 2);
			context.fill();
			context.restore();
		}
		if (inCity > 0) {
			context.globalAlpha = inCity;
			context.fillStyle = css(mixRgb(TOWER_NIGHT, TOWER_DAY, dawn));
			for (const tower of this.towers) {
				context.fillRect(tower.x - unit * 0.4, tower.y, tower.w, tower.h + 1);
			}
			context.globalAlpha = 1;
		}
	}

	private moveBeam(time: number): void {
		const { beam, view } = this;
		if (!beam.held) {
			beam.goalX = view.width * (0.55 + 0.42 * Math.sin(time * 0.35));
			beam.goalY = horizonOf(view) - view.height * 0.08;
		}
		const follow = beam.held ? 0.14 : 0.04;
		beam.x += (beam.goalX - beam.x) * follow;
		beam.y += (beam.goalY - beam.y) * follow;
	}

	/** The motorcycle going around the block, with the street it just left still warm. */
	private drawPatrol(time: number, amount: number, unit: number): void {
		if (amount <= 0 || this.route.length < 2) return;
		const legs = this.route.length - 1;
		const position = (time * 0.5 + 2.4) % legs;
		this.context.fillStyle = SIGNAL;
		for (let step = 0; step < 16; step++) {
			const at = (position - step * 0.045 + legs) % legs;
			const corner = this.route[Math.floor(at)];
			const next = this.route[Math.floor(at) + 1];
			if (!corner || !next) continue;
			const size = unit * (step === 0 ? 2.8 : 1.5);
			const t = at % 1;
			this.context.globalAlpha = amount * (1 - step / 16);
			this.context.fillRect(
				mix(corner.x, next.x, t) - size / 2,
				mix(corner.y, next.y, t) - size / 2,
				size,
				size,
			);
		}
		this.context.globalAlpha = 1;
	}
}

/**
 * Ties the night to the scroll with GSAP: which shape the lights take, what time it is, and which
 * text is on screen. Loaded at the first scroll (see index.ts), so it costs nothing at page load.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DAWN, type CityLights } from './lights';

gsap.registerPlugin(ScrollTrigger);

const clamp = gsap.utils.clamp(0, 1);
/** Progress of `value` between two marks, 0 to 1. */
const between = (value: number, start: number, end: number): number =>
	clamp((value - start) / (end - start));

/** "2h47" in minutes since noon, so a night never goes backwards. */
function minutes(time: string): number {
	const [hour = 0, minute = 0] = time.split('h').map(Number);
	return ((hour + 12) % 24) * 60 + minute;
}

function label(total: number): string {
	const rounded = Math.round(total);
	const hour = (Math.floor(rounded / 60) + 12) % 24;
	const minute = rounded % 60;
	return `${hour}h${minute ? String(minute).padStart(2, '0') : ''}`;
}

export function followScroll(stage: HTMLElement, lights: CityLights, animated: boolean): void {
	const hero = stage.querySelector<HTMLElement>('[data-hero-copy]');
	const scenes = gsap.utils.toArray<HTMLElement>('[data-scene]', stage);
	const alertScene = stage.querySelector<HTMLElement>('[data-scene="alert"]');
	const steps = gsap.utils.toArray<HTMLElement>('[data-alert-step]', stage);
	const clock = stage.querySelector<HTMLElement>('[data-clock]');
	const clockLabel = clock?.querySelector<HTMLElement>('[data-clock-label]');
	const clockHand = clock?.querySelector<HTMLElement>('[data-clock-hand]');
	const opening = minutes(clock?.dataset['clock'] ?? '18h30');
	const [first, last] = [minutes('18h'), minutes('7h')];

	const entered = scenes.map(() => 0);
	let alertProgress = 0;
	const shown = { time: opening };

	const paintClock = (): void => {
		if (!clockLabel || !clockHand) return;
		const text = label(shown.time);
		if (clockLabel.textContent !== text) clockLabel.textContent = text;
		clockHand.style.transform = `translateX(${between(shown.time, first, last) * 100}%)`;
	};
	const wake = (): void => lights.wake();
	/**
	 * Every change goes through these, so scrolling back halfway just turns the trip around. For
	 * less motion the value lands at once (quickTo needs a duration).
	 */
	const follow = <T extends object>(target: T, key: keyof T & string, onUpdate: () => void) => {
		if (animated) return gsap.quickTo(target, key, { duration: 0.5, ease: 'power3', onUpdate });
		return (value: number): void => {
			gsap.set(target, { [key]: value });
			onUpdate();
		};
	};
	const toShape = follow(lights.state, 'shape', wake);
	const toAlert = follow(lights.state, 'alert', wake);
	const toDawn = follow(lights.state, 'dawn', wake);
	const toTime = follow(shown, 'time', paintClock);

	const sync = (): void => {
		const cut = between(alertProgress, 0.03, 0.09);
		const gathered = between(alertProgress, 0.52, 0.74);
		const day = entered[scenes.length - 1] ?? 0;
		toShape(Math.min(DAWN, entered.reduce((sum, value) => sum + value, 0) + cut + gathered));
		toAlert(cut * (1 - between(alertProgress, 0.74, 0.92)));
		toDawn(between(day, 0.25, 0.85));
		stage.toggleAttribute('data-day', day > 0.7);

		const active = Math.min(steps.length - 1, Math.floor(alertProgress * steps.length));
		steps.forEach((step, index) => step.toggleAttribute('data-active', index === active));

		let time = opening;
		scenes.forEach((scene, index) => {
			const arrival = minutes(scene.dataset['time'] ?? '');
			if (scene === alertScene && entered[index] === 1) {
				time = minutes(steps[active]?.dataset['alertStep'] ?? '');
			} else {
				time += (arrival - time) * (entered[index] ?? 0);
			}
		});
		toTime(time);

		// A text arrives once its shape is nearly there, and leaves as the next one starts.
		if (hero) hero.style.opacity = String(1 - between(entered[0] ?? 0, 0.1, 0.5));
		scenes.forEach((scene, index) => {
			const copy = scene.querySelector<HTMLElement>('[data-copy]');
			if (!copy) return;
			const arrive = between(entered[index] ?? 0, 0.55, 0.95);
			const leave = between(entered[index + 1] ?? 0, 0.02, 0.35);
			copy.style.opacity = String(arrive * (1 - leave));
		});
	};

	scenes.forEach((scene, index) => {
		ScrollTrigger.create({
			trigger: scene,
			start: 'top bottom',
			end: 'top 12%',
			onUpdate: ({ progress }) => {
				entered[index] = progress;
				sync();
			},
			onRefresh: ({ progress }) => {
				entered[index] = progress;
			},
		});
	});
	if (alertScene) {
		ScrollTrigger.create({
			trigger: alertScene,
			start: 'top top',
			end: 'bottom bottom',
			onUpdate: ({ progress }) => {
				alertProgress = progress;
				sync();
			},
			onRefresh: ({ progress }) => {
				alertProgress = progress;
			},
		});
	}
	stage.dataset['ready'] = '';
	ScrollTrigger.refresh();
	sync();
}

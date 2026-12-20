/**
 * Starts the 3D tower next to the floor plans when the section gets close to the screen, and keeps
 * it in step with the plan tabs. Without WebGL nothing changes: the plans keep their photos.
 */
import type { PlanUnits, Tower } from './tower-scene';

const section = document.querySelector<HTMLElement>('[data-tower-section]');
const figure = section?.querySelector<HTMLElement>('[data-tower]');
const canvas = figure?.querySelector('canvas');
const caption = figure?.querySelector('figcaption');

function supportsWebGL() {
	try {
		return !!document.createElement('canvas').getContext('webgl2');
	} catch {
		return false;
	}
}

function selectedPlan(root: HTMLElement) {
	return root.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.dataset.plan ?? '';
}

async function start(root: HTMLElement, frame: HTMLElement, surface: HTMLCanvasElement) {
	const plans = JSON.parse(frame.dataset.plans ?? '[]') as (PlanUnits & { caption: string })[];
	const { createTower } = await import('./tower-scene');
	frame.hidden = false;
	root.classList.add('has-tower');
	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const tower: Tower = createTower(surface, frame, plans, reduceMotion);

	const show = () => {
		const id = selectedPlan(root);
		tower.select(id);
		if (caption) caption.textContent = plans.find((plan) => plan.id === id)?.caption ?? '';
	};
	show();
	const tabs = root.querySelector('[role="tablist"]');
	if (tabs)
		new MutationObserver(show).observe(tabs, { subtree: true, attributeFilter: ['aria-selected'] });
}

// The WebGL probe itself creates a context, which is costly on phones, so it waits for the section too.
if (section && figure && canvas) {
	const observer = new IntersectionObserver(
		(entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				observer.disconnect();
				if (supportsWebGL()) void start(section, figure, canvas);
			}
		},
		{ rootMargin: '600px 0px' },
	);
	observer.observe(section);
}

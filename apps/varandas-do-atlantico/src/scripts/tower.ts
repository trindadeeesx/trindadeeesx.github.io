/**
 * Starts the 3D tower next to the floor plans when the section gets close to the screen, and keeps
 * it in step with the plan tabs. Without WebGL nothing changes: the plans keep their photos.
 */
import { whenScrolled } from './motion';
import type { PlanUnits, Tower } from './tower-scene/index';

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
	const stage = root.querySelector<HTMLElement>('[data-tower-stage]') ?? frame;
	const plans = JSON.parse(frame.dataset.plans ?? '[]') as (PlanUnits & { caption: string })[];
	const { createTower } = await import('./tower-scene/index');
	frame.hidden = false;
	root.classList.add('has-tower');
	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const tower: Tower = createTower({
		canvas: surface,
		figure: frame,
		stage,
		hint: frame.querySelector<HTMLElement>('[data-tower-hint]'),
		plans,
		reduceMotion,
	});

	const show = (byVisitor = true) => {
		const id = selectedPlan(root);
		tower.select(id, byVisitor);
		if (caption) caption.textContent = plans.find((plan) => plan.id === id)?.caption ?? '';
	};
	show(false);
	const tabs = root.querySelector('[role="tablist"]');
	if (tabs)
		new MutationObserver(() => show()).observe(tabs, {
			subtree: true,
			attributeFilter: ['aria-selected'],
		});
}

/**
 * The section sits well below the fold, so nothing 3D happens until the visitor scrolls: then the
 * tower loads while the section is still a screen or so away, ready by the time it shows. The WebGL
 * probe waits too, since creating a context is costly on phones.
 */
function watch(root: HTMLElement, frame: HTMLElement, surface: HTMLCanvasElement) {
	const observer = new IntersectionObserver(
		(entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				observer.disconnect();
				if (supportsWebGL()) void start(root, frame, surface);
			}
		},
		{ rootMargin: '1200px 0px' },
	);
	observer.observe(root);
}

if (section && figure && canvas) {
	whenScrolled(async () => watch(section, figure, canvas));
}

// The store shows one step at a time: the catalog, the checkout or the tracking of an order.
import { $ } from '@trindade/api-console/dom';

const steps = [...document.querySelectorAll<HTMLElement>('[data-step]')];

/** Shows one step and moves focus to it. */
export function showStep(name: string, focus?: HTMLElement | null): void {
	for (const step of steps) step.hidden = step.dataset.step !== name;
	const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	$('#painel-loja').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
	focus?.focus({ preventScroll: true });
}

/** Shows, inside a step, the drawing of one piece. */
export function showPiece(root: HTMLElement, id: string): void {
	for (const piece of root.querySelectorAll<HTMLElement>('[data-piece]'))
		piece.hidden = piece.dataset.piece !== id;
}

/**
 * The loose fruit follows the mouse, more the closer it is to the camera. Transforms go straight to
 * each piece, and the loop stops when everything has settled.
 */
import { MOTION } from './motion';

export function followPointer(stage: HTMLElement): void {
	const query = window.matchMedia(`${MOTION} and (hover: hover) and (pointer: fine)`);
	const pieces = [...stage.querySelectorAll<HTMLElement>('[data-depth]')].map((element) => ({
		element,
		depth: Number(element.dataset['depth']),
	}));
	const target = { x: 0, y: 0 };
	const now = { x: 0, y: 0 };
	let frame = 0;

	const step = (): void => {
		now.x += (target.x - now.x) * 0.09;
		now.y += (target.y - now.y) * 0.09;
		for (const { element, depth } of pieces) {
			if (!element.classList.contains('is-on')) continue;
			element.style.transform = `translate3d(${(-now.x * depth).toFixed(1)}px, ${(-now.y * depth).toFixed(1)}px, 0)`;
		}
		const settled = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) < 0.002;
		frame = settled ? 0 : requestAnimationFrame(step);
	};

	stage.addEventListener('pointermove', (event) => {
		if (!query.matches || stage.hasAttribute('data-open')) return;
		target.x = (event.clientX / window.innerWidth) * 2 - 1;
		target.y = (event.clientY / window.innerHeight) * 2 - 1;
		frame ||= requestAnimationFrame(step);
	});
}

// The opening: switching flavors changes the whole stage. The flight to the columns, driven by the
// scroll, comes in later (act.ts).
import { MOTION, whenScrolled } from './motion';
import { showPhoto } from './photos';
import { followPointer } from './pieces';

const COLORS = ['--peel', '--word', '--pulp', '--deep'];
const OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';
const IN = 'cubic-bezier(0.23, 1, 0.32, 1)';

const stage = document.querySelector<HTMLElement>('[data-stage]');
if (stage) setup(stage);

function setup(root: HTMLElement): void {
	const moving = window.matchMedia(MOTION);
	const all = (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];
	const pops = all('[data-pop]');
	const order = pops.map((pop) => pop.dataset['pop'] ?? '');
	const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
	let current = root.dataset['flavor'] ?? '';

	const mark = (id: string): void => {
		for (const pop of pops) pop.classList.toggle('is-on', pop.dataset['pop'] === id);
		for (const piece of all('[data-pieces] [data-of]')) {
			piece.classList.toggle('is-on', piece.dataset['of'] === id);
		}
	};

	/** The old one is thrown to one side while the new one swings in from the other. */
	const swap = (from: string, to: string): void => {
		const side = order.indexOf(to) > order.indexOf(from) ? 1 : -1;
		for (const pop of pops) {
			const id = pop.dataset['pop'];
			const holder = pop.querySelector<HTMLElement>('[data-swap]');
			if (!holder || (id !== from && id !== to)) continue;
			// Picking up from wherever a previous swap left it.
			const now = getComputedStyle(holder).transform;
			for (const running of holder.getAnimations()) running.cancel();
			if (id === to) {
				pop.classList.remove('is-leaving');
				holder.animate(
					[
						{ transform: `translate(${side * 78}vw, -8vh) rotate(${side * 34}deg)` },
						{ transform: 'none' },
					],
					{ duration: 640, easing: IN },
				);
			} else {
				pop.classList.add('is-leaving');
				const leaving = holder.animate(
					[
						{ transform: now },
						{ transform: `translate(${side * -78}vw, 10vh) rotate(${side * -30}deg)` },
					],
					{ duration: 420, easing: OUT },
				);
				leaving.addEventListener('finish', () => pop.classList.remove('is-leaving'));
			}
		}
	};

	const change = (id: string): void => {
		if (id === current) return;
		const from = current;
		current = id;
		root.dataset['flavor'] = id;
		const colors = root.querySelector<HTMLElement>(`[data-column="${id}"]`)?.style;
		for (const name of COLORS) root.style.setProperty(name, colors?.getPropertyValue(name) ?? '');
		if (themeColor) themeColor.content = colors?.getPropertyValue('--peel').trim() ?? '';
		for (const info of all('[data-info] [data-of]')) {
			info.hidden = info.dataset['of'] !== id;
			if (!info.hidden && moving.matches) {
				info.animate([{ opacity: 0, transform: 'translateY(14px)' }, {}], {
					duration: 360,
					easing: IN,
				});
			}
		}
		const still = root.querySelector('[data-still]');
		if (still) showPhoto(still, order.indexOf(id));
		mark(id);
		if (moving.matches && !root.hasAttribute('data-open')) swap(from, id);
	};

	root.querySelector('[data-picker]')?.addEventListener('change', (event) => {
		change((event.target as HTMLInputElement).value);
	});
	mark(current);
	root.setAttribute('data-ready', '');
	// The browser may keep the choice of a page that was reloaded.
	const kept = root.querySelector<HTMLInputElement>('[data-picker] :checked')?.value;
	if (kept) change(kept);

	followPointer(root);
	whenScrolled(() => import('./act').then(({ fly }) => fly(root)));
}

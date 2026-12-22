// The box: buttons all over the page add to it ([data-add]), and it fills one mold at a time.
import { toast } from '@trindade/ui/scripts/toast';
import { MOTION } from './motion';

const box = document.querySelector<HTMLElement>('[data-box]');
if (box) setup(box);

function setup(root: HTMLElement): void {
	const size = Number(root.dataset['size']);
	const moving = window.matchMedia(MOTION);
	const slots = [...root.querySelectorAll<HTMLElement>('[data-slot]')];
	const counters = [...root.querySelectorAll<HTMLOutputElement>('[data-count]')];
	const total = root.querySelector<HTMLElement>('[data-total]');
	const pill = root.querySelector<HTMLElement>('[data-pill]');
	const flavors = counters.map((counter) => counter.dataset['count'] ?? '');
	const names = new Map(
		flavors.map((id) => [
			id,
			root.querySelector(`[data-count="${id}"]`)?.closest('li')?.querySelector('.name')
				?.textContent ?? id,
		]),
	);
	let content: string[] = [];
	let inView = false;

	const render = (): void => {
		slots.forEach((slot, index) => {
			const wanted = content[index];
			for (const image of slot.querySelectorAll<HTMLElement>('[data-of]')) {
				const show = image.dataset['of'] === wanted;
				if (show && image.hidden && moving.matches) {
					image.animate([{ transform: 'translateY(-70%) rotate(9deg)', opacity: 0 }, {}], {
						duration: 460,
						easing: 'cubic-bezier(0.34, 1.5, 0.64, 1)',
					});
				}
				image.hidden = !show;
			}
		});
		for (const counter of counters) {
			counter.value = String(content.filter((id) => id === counter.dataset['count']).length);
		}
		const count = content.length;
		const left = size - count;
		if (total) {
			total.textContent =
				count === 0
					? 'A caixa está vazia'
					: left
						? `${count} de ${size}: ${left === 1 ? 'falta 1' : `faltam ${left}`}`
						: 'Caixa fechada, pode pedir';
		}
		if (pill) {
			pill.hidden = count === 0 || inView;
			pill.textContent = left ? `Sua caixa: ${count} de ${size}` : 'Sua caixa está cheia';
		}
	};

	const add = (id: string): void => {
		if (content.length === size) {
			toast(`A caixa já tem ${size}. Tire um pra trocar de sabor.`);
			return;
		}
		content.push(id);
		render();
	};

	document.addEventListener('click', (event) => {
		const button = (event.target as Element).closest<HTMLElement>('[data-add]');
		if (button?.dataset['add']) add(button.dataset['add']);
	});

	root.addEventListener('click', (event) => {
		const button = (event.target as Element).closest('button');
		if (!button) return;
		const remove = button.dataset['remove'];
		if (remove) {
			const index = content.lastIndexOf(remove);
			if (index >= 0) content.splice(index, 1);
			render();
		} else if (button.hasAttribute('data-empty')) {
			content = [];
			render();
		} else if (button.hasAttribute('data-surprise')) {
			// Keeps what is already there and draws the rest.
			while (content.length < size) {
				content.push(flavors[Math.floor(Math.random() * flavors.length)] ?? '');
			}
			render();
		} else if (button.hasAttribute('data-order')) {
			const left = size - content.length;
			if (left) {
				toast(left === 1 ? 'Falta 1 picolé pra fechar.' : `Faltam ${left} picolés pra fechar.`);
				return;
			}
			const summary = flavors
				.map((id) => [content.filter((item) => item === id).length, names.get(id)] as const)
				.filter(([count]) => count)
				.map(([count, name]) => `${count} de ${name?.toLowerCase()}`)
				.join(', ');
			toast(`Caixa com ${summary}. A marca é fictícia, então nada foi enviado.`, 5200);
		}
	});

	new IntersectionObserver(([entry]) => {
		inView = entry?.isIntersecting ?? false;
		if (pill) pill.hidden = content.length === 0 || inView;
	}).observe(root);
}

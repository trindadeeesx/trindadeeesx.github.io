/** The kits page: the choices update pictures and prices, and the whole set goes in the cart. */
import { discount } from '../lib/discount';
import { money } from '../lib/urls';
import { addKit, type Item } from './cart';

const selected = (select: HTMLSelectElement | null) => select?.selectedOptions[0];

function read(part: HTMLElement): Item {
	const choice = selected(part.querySelector<HTMLSelectElement>('[data-choice]'));
	if (choice) {
		const { name = '', detail = '', price = '0', image } = choice.dataset;
		return { name, detail, price: Number(price), image: image || undefined };
	}
	const { name = '', detail = '', price = '0', image, photos } = part.dataset;
	if (!photos) return { name, detail, price: Number(price), image: image || undefined };

	const colors = part.querySelector<HTMLSelectElement | HTMLInputElement>('[data-color]');
	const print = part.querySelector<HTMLSelectElement>('[data-print]');
	const size = part.querySelector<HTMLSelectElement>('[data-size]')?.value;
	const color = colors?.value ?? '';
	const pictures = JSON.parse(photos) as Record<string, string>;
	// The same words the product card uses, so alike pieces share a row in the cart.
	const words = [
		colors instanceof HTMLSelectElement ? selected(colors)?.text.trim() : '',
		print && print.value !== 'lisa' ? `estampa ${selected(print)?.text.trim() ?? ''}` : '',
		size ? `tamanho ${size}` : 'tamanho único',
	];
	return {
		name,
		detail: words.filter(Boolean).join(', '),
		price: Number(price),
		image: pictures[print ? `${color}-${print.value}` : color],
	};
}

document.querySelectorAll<HTMLElement>('[data-kit]').forEach((kit) => {
	const parts = [...kit.querySelectorAll<HTMLElement>('[data-part]')];
	const fill = (selector: string, text: string) => {
		const element = kit.querySelector(selector);
		if (element) element.textContent = text;
	};

	kit.addEventListener('change', () => {
		let full = 0;
		for (const part of parts) {
			const item = read(part);
			full += item.price;
			const picture = part.querySelector('img');
			if (picture && item.image) picture.src = item.image;
			const price = part.querySelector('[data-part-price]');
			if (price) price.textContent = money(item.price);
		}
		fill('[data-kit-full]', money(full));
		fill('[data-kit-due]', money(full - discount(full, parts.length, '').value));
	});

	kit.querySelector('[data-kit-buy]')?.addEventListener('click', () => {
		addKit(kit.dataset.kit ?? '', parts.map(read));
	});
});

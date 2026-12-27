/** A card of the drop: color, print and size change the picture and what goes in the cart. */
import { addToCart } from './cart';

document.querySelectorAll<HTMLElement>('[data-product]').forEach((card) => {
	const image = card.querySelector('img');
	const turn = card.querySelector<HTMLButtonElement>('[data-turn]');
	const photos = JSON.parse(card.dataset.photos ?? '{}') as Record<string, string>;
	const picked = (kind: string) =>
		card.querySelector<HTMLInputElement>(`input[name$="-${kind}"]:checked`);
	const label = (input: HTMLInputElement | null) => input?.parentElement?.textContent.trim() ?? '';

	let back = false;
	let shown = image?.getAttribute('src') ?? '';
	const update = () => {
		const color = picked('color')?.value ?? '';
		const print = picked('print')?.value;
		const key = print && (!turn || back) ? `${color}-${print}` : color;
		const src = photos[key] ?? shown;
		turn?.setAttribute('aria-pressed', String(back));
		if (turn) turn.textContent = back ? 'Ver de frente' : 'Ver as costas';
		if (!image) return;
		const many = card.querySelectorAll('input[name$="-color"]').length > 1;
		image.alt = [image.dataset.alt, many ? label(picked('color')).toLowerCase() : '']
			.filter(Boolean)
			.join(', ');
		shown = src;
		image.src = src;
	};

	turn?.addEventListener('click', () => {
		back = !back;
		update();
	});
	card.addEventListener('change', (event) => {
		// Choosing a print is asking to see it.
		if (event.target instanceof HTMLInputElement && event.target.name.endsWith('-print'))
			back = true;
		update();
	});

	card.querySelector('[data-buy]')?.addEventListener('click', () => {
		const color = picked('color')?.value ?? '';
		const print = picked('print');
		const size = card.querySelector<HTMLSelectElement>('[data-size]')?.value ?? '';
		const detail = [
			card.querySelectorAll('input[name$="-color"]').length > 1 ? label(picked('color')) : '',
			print && print.value !== 'lisa' ? `estampa ${label(print)}` : '',
			size === 'Único' ? 'tamanho único' : `tamanho ${size}`,
		]
			.filter(Boolean)
			.join(', ');
		addToCart({
			name: card.dataset.name ?? '',
			detail,
			price: Number(card.dataset.price),
			// The printed side shows best what was chosen.
			image: photos[print && print.value !== 'lisa' ? `${color}-${print.value}` : color],
		});
	});
	update();
});

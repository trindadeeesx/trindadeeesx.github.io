// Filter chips on the category pages. Without JS every product shows.
// The chosen type goes in the URL hash, so /masculino/#Camisas opens filtered.
const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-filter-type]')];
const products = [...document.querySelectorAll<HTMLElement>('[data-product-type]')];
const counter = document.querySelector('[data-filter-count]');
const ALL = 'Tudo';

function show(type: string): void {
	let visible = 0;
	for (const product of products) {
		const match = type === ALL || product.dataset['productType'] === type;
		product.hidden = !match;
		if (match) visible++;
	}
	if (counter) counter.textContent = `${String(visible)} ${visible === 1 ? 'peça' : 'peças'}`;
	for (const chip of chips) {
		chip.setAttribute('aria-pressed', String(chip.dataset['filterType'] === type));
	}
}

for (const chip of chips) {
	chip.addEventListener('click', () => {
		const type = chip.dataset['filterType'] ?? ALL;
		show(type);
		history.replaceState(null, '', type === ALL ? location.pathname : `#${type}`);
	});
}

const fromHash = decodeURIComponent(location.hash.slice(1));
if (chips.some((chip) => chip.dataset['filterType'] === fromHash)) show(fromHash);

// The demo bag only counts items. The count is kept in localStorage when the
// browser allows it; otherwise it lives in memory for the current page.
const STORAGE_KEY = 'restinga-sacola';

function readStored(): number | null {
	try {
		return Number(localStorage.getItem(STORAGE_KEY)) || 0;
	} catch {
		return null;
	}
}

let count = readStored() ?? 0;

function show(): void {
	for (const element of document.querySelectorAll('[data-bag-count]')) {
		element.textContent = String(count);
	}
}

export function addToBag(): void {
	count = (readStored() ?? count) + 1;
	try {
		localStorage.setItem(STORAGE_KEY, String(count));
	} catch {
		// Storage blocked: keep counting in memory.
	}
	show();
}

// "Adicionar" buttons on product cards.
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-add-to-bag]')) {
	button.addEventListener('click', () => {
		addToBag();
		button.textContent = 'Na sacola';
		button.dataset['added'] = '';
	});
}

show();

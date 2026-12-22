// The demo bag: which pieces, in which size and how many. Kept in localStorage when the browser
// allows it, otherwise in memory for the current page. Nothing is ever charged.
import { toast } from '@trindade/ui/scripts/toast';

export interface BagItem {
	id: string;
	size: string;
	qty: number;
}

const STORAGE_KEY = 'restinga-sacola-pecas';
export const MAX_QTY = 9;
let memory: BagItem[] = [];

function isItem(value: unknown): value is BagItem {
	const item = value as BagItem;
	return typeof item?.id === 'string' && typeof item.size === 'string' && item.qty > 0;
}

export function readBag(): BagItem[] {
	try {
		const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
		return Array.isArray(parsed) ? parsed.filter(isItem) : [];
	} catch {
		return memory.map((item) => ({ ...item }));
	}
}

export function writeBag(items: BagItem[]): void {
	memory = items;
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
	} catch {
		// Storage blocked: keep the bag in memory.
	}
	showCount();
}

export function addToBag(id: string, size: string): void {
	const items = readBag();
	const same = items.find((item) => item.id === id && item.size === size);
	if (same) same.qty = Math.min(same.qty + 1, MAX_QTY);
	else items.push({ id, size, qty: 1 });
	writeBag(items);
}

function showCount(): void {
	const count = String(readBag().reduce((total, item) => total + item.qty, 0));
	for (const element of document.querySelectorAll('[data-bag-count]')) {
		element.textContent = count;
	}
}

// "Adicionar" on product cards: size M, which can be changed in the bag.
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-add-to-bag]')) {
	button.addEventListener('click', () => {
		addToBag(button.dataset['addToBag'] ?? '', 'M');
		button.textContent = 'Na sacola';
		button.dataset['added'] = '';
		toast(`${button.dataset['name'] ?? 'Peça'} na sacola, tamanho M. Dá pra trocar na sacola.`);
	});
}

showCount();

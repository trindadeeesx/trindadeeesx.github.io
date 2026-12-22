// The bag page: one row per piece and size, built from the row templates the page renders for
// every product, plus the totals. "Finalizar compra" only explains that the store is a demo.
import { toast } from '@trindade/ui/scripts/toast';
import { MAX_QTY, readBag, writeBag, type BagItem } from './bag';

const list = document.querySelector<HTMLElement>('[data-bag-list]');
const filled = document.querySelector<HTMLElement>('[data-bag-filled]');
const empty = document.querySelector<HTMLElement>('[data-bag-empty]');
const brl = (value: number): string =>
	value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0 });

function template(id: string): HTMLTemplateElement | null {
	return document.querySelector<HTMLTemplateElement>(`template[data-bag-row="${CSS.escape(id)}"]`);
}

function setText(selector: string, text: string): void {
	for (const element of document.querySelectorAll(selector)) element.textContent = text;
}

function render(): void {
	if (!list || !filled || !empty) return;
	const items = readBag().filter((item) => template(item.id));
	let subtotal = 0;
	let pieces = 0;
	list.replaceChildren(
		...items.map((item, index) => {
			const tpl = template(item.id) as HTMLTemplateElement;
			const price = Number(tpl.dataset['price']);
			const row = (tpl.content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
			row.dataset['index'] = String(index);
			const select = row.querySelector<HTMLSelectElement>('[data-size]');
			if (select) select.value = item.size;
			const qty = row.querySelector('[data-qty]');
			if (qty) qty.textContent = String(item.qty);
			const lineTotal = row.querySelector('[data-line-total]');
			if (lineTotal) lineTotal.textContent = brl(price * item.qty);
			const less = row.querySelector<HTMLButtonElement>('[data-step="-1"]');
			if (less) less.disabled = item.qty <= 1;
			const more = row.querySelector<HTMLButtonElement>('[data-step="1"]');
			if (more) more.disabled = item.qty >= MAX_QTY;
			subtotal += price * item.qty;
			pieces += item.qty;
			return row;
		}),
	);
	filled.hidden = items.length === 0;
	empty.hidden = items.length > 0;
	setText('[data-bag-pieces]', pieces === 1 ? '1 peça' : `${pieces} peças`);
	setText('[data-bag-subtotal]', brl(subtotal));
	setText('[data-bag-pix]', brl(Math.round(subtotal * 0.95)));
	setText('[data-bag-installments]', `6x de ${brl(Math.ceil(subtotal / 6))} sem juros`);
}

function update(change: (items: BagItem[], index: number) => void, target: Element): void {
	const row = target.closest<HTMLElement>('[data-index]');
	if (!row) return;
	const items = readBag();
	change(items, Number(row.dataset['index']));
	writeBag(items);
	render();
}

list?.addEventListener('click', (event) => {
	const button = (event.target as Element).closest<HTMLButtonElement>('button');
	if (!button) return;
	if (button.dataset['step']) {
		const step = Number(button.dataset['step']);
		update((items, index) => {
			const item = items[index];
			if (item) item.qty = Math.min(Math.max(item.qty + step, 1), MAX_QTY);
		}, button);
	} else if ('remove' in button.dataset) {
		update((items, index) => items.splice(index, 1), button);
		toast('Peça tirada da sacola.');
		document.querySelector<HTMLElement>('[data-bag-title]')?.focus();
	}
});

list?.addEventListener('change', (event) => {
	const select = event.target as HTMLSelectElement;
	if (!select.matches('[data-size]')) return;
	update((items, index) => {
		const item = items[index];
		if (!item) return;
		const twin = items.find(
			(other, i) => i !== index && other.id === item.id && other.size === select.value,
		);
		if (twin) {
			twin.qty = Math.min(twin.qty + item.qty, MAX_QTY);
			items.splice(index, 1);
		} else {
			item.size = select.value;
		}
	}, select);
});

document.querySelector('[data-checkout]')?.addEventListener('click', () => {
	toast('Loja demonstrativa: nada é cobrado. Num site de verdade, aqui seguiria pro pagamento.');
});

render();

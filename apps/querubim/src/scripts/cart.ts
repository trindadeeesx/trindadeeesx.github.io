/** The pretend cart: kept in this browser, nothing is sold or sent. */
import { couponCode, discount, kitPercent } from '../lib/discount';
import { money } from '../lib/urls';

export interface Item {
	name: string;
	detail: string;
	price: number;
	image?: string | undefined;
}

const key = 'querubim-cart';
const couponKey = 'querubim-coupon';

const isItem = (value: unknown): value is Item =>
	typeof value === 'object' &&
	value !== null &&
	'name' in value &&
	'detail' in value &&
	'price' in value;

function read(): Item[] {
	try {
		const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
		return Array.isArray(value) ? value.filter(isItem) : [];
	} catch {
		return [];
	}
}

let items = read();

function readCoupon() {
	try {
		return localStorage.getItem(couponKey) ?? '';
	} catch {
		return '';
	}
}

let coupon = readCoupon();

function setCoupon(value: string) {
	coupon = value;
	try {
		if (value) localStorage.setItem(couponKey, value);
		else localStorage.removeItem(couponKey);
	} catch {
		// Storage blocked: the coupon lasts while the page is open.
	}
	render();
}

function save() {
	try {
		localStorage.setItem(key, JSON.stringify(items));
	} catch {
		// Storage blocked: the cart lasts while the page is open.
	}
	render();
}

/** Items that are alike make one row with a quantity. */
function rows() {
	const groups = new Map<string, { item: Item; count: number }>();
	for (const item of items) {
		const key = JSON.stringify([item.name, item.detail, item.price]);
		const group = groups.get(key);
		if (group) group.count++;
		else groups.set(key, { item, count: 1 });
	}
	return [...groups.values()];
}

const same = (a: Item, b: Item) =>
	a.name === b.name && a.detail === b.detail && a.price === b.price;

function button(text: string, label: string, onClick: () => void) {
	const element = document.createElement('button');
	element.type = 'button';
	element.textContent = text;
	element.setAttribute('aria-label', label);
	element.addEventListener('click', onClick);
	return element;
}

function row({ item, count }: { item: Item; count: number }) {
	const element = document.createElement('li');
	const picture = document.createElement(item.image ? 'img' : 'i');
	if (picture instanceof HTMLImageElement) {
		picture.src = item.image ?? '';
		picture.alt = '';
	}
	const text = document.createElement('span');
	const name = document.createElement('b');
	name.textContent = item.name;
	text.append(name, item.detail);
	const amount = document.createElement('span');
	amount.className = 'amount';
	const value = document.createElement('output');
	value.textContent = String(count);
	amount.append(
		button('−', `Uma unidade a menos de ${item.name}`, () => {
			items.splice(
				items.findIndex((other) => same(other, item)),
				1,
			);
			save();
		}),
		value,
		button('+', `Mais uma unidade de ${item.name}`, () => {
			items.push(item);
			save();
		}),
	);
	const price = document.createElement('span');
	price.className = 'price';
	price.textContent = money(item.price * count);
	const remove = button('Tirar', `Tirar ${item.name}`, () => {
		items = items.filter((other) => !same(other, item));
		save();
	});
	remove.className = 'remove';
	element.append(picture, text, amount, price, remove);
	return element;
}

function show(selector: string, visible: boolean) {
	document.querySelectorAll(selector).forEach((element) => {
		element.toggleAttribute('hidden', !visible);
	});
}

function render() {
	const subtotal = items.reduce((sum, item) => sum + item.price, 0);
	const delivery = items.length
		? Number(document.querySelector<HTMLInputElement>('[data-delivery]:checked')?.value ?? 0)
		: 0;
	const off = discount(subtotal, items.length, coupon);
	const fill = (selector: string, text: string) => {
		document.querySelectorAll(selector).forEach((element) => {
			element.textContent = text;
		});
	};
	fill('[data-cart-count]', String(items.length));
	fill('[data-cart-total]', money(subtotal));
	fill('[data-cart-shipping]', delivery ? money(delivery) : 'grátis');
	fill('[data-cart-due]', money(subtotal - off.value + delivery));
	fill('[data-cart-after]', money(subtotal - off.value));
	fill(
		'[data-cart-discount-label]',
		off.source === 'kit'
			? `Desconto de kit, ${String(off.percent)}%`
			: `Cupom ${couponCode}, ${String(off.percent)}%`,
	);
	fill('[data-cart-discount]', `− ${money(off.value)}`);
	show('[data-cart-discounted]', off.percent > 0);
	document.querySelectorAll('[data-cart-total]').forEach((element) => {
		element.classList.toggle('was', off.percent > 0);
	});

	const more = 5 - items.length;
	fill(
		'[data-cart-hint]',
		kitPercent(items.length) === 0
			? 'Com 3 peças, 10% de desconto. Com 5 ou mais, 15%.'
			: more > 0
				? `Com mais ${String(more)} ${more > 1 ? 'peças' : 'peça'}, o desconto de kit vai a 15%.`
				: '',
	);
	fill(
		'[data-coupon-state]',
		!coupon
			? ''
			: off.source === 'cupom'
				? `${couponCode} aplicado: 10% nas peças.`
				: `${couponCode} não soma com o kit. Vale o desconto maior, o do kit.`,
	);
	show('[data-coupon-remove]', coupon !== '');
	document.querySelectorAll('[data-cart-list]').forEach((list) => {
		list.replaceChildren(...rows().map(row));
	});
	document.querySelectorAll('[data-cart-empty]').forEach((element) => {
		element.toggleAttribute('hidden', items.length > 0);
	});
	document.querySelectorAll('[data-cart-filled]').forEach((element) => {
		element.toggleAttribute('hidden', items.length === 0);
	});
}

function announce(text: string) {
	const status = document.querySelector('[data-cart-status]');
	if (status) status.textContent = text;
}

export function addToCart(item: Item) {
	items.push(item);
	save();
	announce(`${item.name} foi pra sacola.`);
}

export function addKit(name: string, pieces: Item[]) {
	items.push(...pieces);
	save();
	announce(`Kit ${name} foi pra sacola.`);
}

const dialog = document.querySelector<HTMLDialogElement>('[data-cart]');
document.querySelector('[data-cart-open]')?.addEventListener('click', () => dialog?.showModal());
document.querySelectorAll('[data-cart-finish]').forEach((finish) => {
	finish.addEventListener('click', () => {
		if (!items.length) return;
		items = [];
		setCoupon('');
		save();
		document.querySelectorAll('[data-cart-note]').forEach((note) => {
			note.textContent =
				'Pedido de mentira feito. A Querubim é fictícia: nada foi cobrado nem enviado.';
		});
	});
});
const couponForm = document.querySelector<HTMLFormElement>('[data-coupon]');
const couponError = document.querySelector('[data-coupon-error]');
couponForm?.addEventListener('submit', (event) => {
	event.preventDefault();
	const input = couponForm.querySelector('input');
	const typed = input?.value.trim().toUpperCase() ?? '';
	const valid = typed === couponCode;
	if (couponError) {
		couponError.textContent = valid ? '' : typed ? 'Esse cupom não existe.' : 'Escreva o cupom.';
	}
	input?.setAttribute('aria-invalid', String(!valid));
	if (!valid) return;
	if (input) input.value = '';
	setCoupon(couponCode);
});
document.querySelector('[data-coupon-remove]')?.addEventListener('click', () => {
	setCoupon('');
});
if (coupon) couponForm?.closest('details')?.setAttribute('open', '');
document.querySelectorAll('[data-delivery]').forEach((input) => {
	input.addEventListener('change', render);
});
document.querySelectorAll<HTMLButtonElement>('[data-add]').forEach((button) => {
	button.addEventListener('click', () => {
		const { name = '', detail = '', price = '0', image } = button.dataset;
		addToCart({ name, detail, price: Number(price), image });
	});
});
render();

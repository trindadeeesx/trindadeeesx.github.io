const KEY = 'dmd-cart';
const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel);

/** For elements that are part of the layout or of the page being handled. */
function must<T extends HTMLElement = HTMLElement>(sel: string): T {
	const element = $<T>(sel);
	if (!element) throw new Error(`Missing element: ${sel}`);
	return element;
}

function read(): string[] {
	try {
		return JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[];
	} catch {
		return [];
	}
}

let cart = read();

function save(next: string[]) {
	cart = next;
	try {
		localStorage.setItem(KEY, JSON.stringify(cart));
	} catch {
		// Private mode: the cart lives only on this page.
	}
	must('#cart-count').textContent = String(cart.length);
}

/* Each record is a single used copy, so it goes into the cart once. */
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-add]')) {
	const id = button.dataset.add ?? '';
	const done = () => {
		button.textContent = 'No carrinho';
		button.disabled = true;
	};
	if (cart.includes(id)) done();
	button.addEventListener('click', () => {
		save([...cart, id]);
		done();
	});
}

/* Search, ignoring case and accents. */
const fold = (text: string) =>
	text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase();
const results = $('#results');
if (results) {
	const query = (new URLSearchParams(location.search).get('q') ?? '').trim();
	if (query) {
		const words = fold(query).split(/\s+/);
		let found = 0;
		for (const item of results.querySelectorAll<HTMLElement>('li[data-search]')) {
			const text = fold(item.dataset.search ?? '');
			item.hidden = !words.every((word) => text.includes(word));
			if (!item.hidden) found++;
		}
		must('#result').textContent = found
			? `${found} ${found === 1 ? 'disco' : 'discos'} para "${query}".`
			: `Nada para "${query}". Tente o nome de uma gaveta, como samba ou rock.`;
		must<HTMLInputElement>('.search input').value = query;
	}
}

/* Cart page */
const data = $('#catalog');
if (data) {
	const catalog = JSON.parse(data.dataset.items ?? '[]') as {
		id: string;
		title: string;
		artist: string;
		price: number;
	}[];
	const render = () => {
		const items = catalog.filter((item) => cart.includes(item.id));
		must('#lines').replaceChildren(
			...items.map((item) => {
				const row = document.createElement('tr');
				const cell = (content: string | Node) => {
					const td = document.createElement('td');
					td.append(content);
					return td;
				};
				const remove = Object.assign(document.createElement('button'), {
					type: 'button',
					textContent: 'riscar',
					className: 'link',
				});
				remove.setAttribute('aria-label', `Riscar ${item.title}`);
				remove.addEventListener('click', () => {
					save(cart.filter((id) => id !== item.id));
					render();
				});
				row.append(cell(`${item.artist}, "${item.title}"`), cell(`R$ ${item.price}`), cell(remove));
				return row;
			}),
		);
		must('#empty').hidden = items.length > 0;
		must('#cart').hidden = must('#checkout').hidden = items.length === 0;
		must('#total').textContent = `R$ ${items.reduce((sum, item) => sum + item.price, 0)}`;
	};
	must('#checkout').addEventListener('click', () => {
		save([]);
		render();
		must('#empty').hidden = true;
		must('#done').textContent =
			`Deferido. Protocolo ${1000 + Math.floor(Math.random() * 9000)}. Nada foi cobrado: esta loja não existe.`;
		must('#done').hidden = false;
	});
	render();
}

$('#newsletter')?.addEventListener('submit', (event) => {
	event.preventDefault();
	must('#newsletter').hidden = true;
	must('#thanks').hidden = false;
});

/* Cookie notice: there is nothing to consent to, so it only informs, once. */
const NOTICE = 'dmd-notice';
const notice = must('#notice');
try {
	notice.hidden = localStorage.getItem(NOTICE) === 'seen';
} catch {
	notice.hidden = false;
}
must('#notice-ok').addEventListener('click', () => {
	notice.hidden = true;
	try {
		localStorage.setItem(NOTICE, 'seen');
	} catch {
		// Private mode: the notice comes back on the next page.
	}
});

// The visitor number is a joke, drawn at random on each visit.
const visitor = $('#visitor');
if (visitor) visitor.textContent = String(10000 + Math.floor(Math.random() * 89999));

save(cart);

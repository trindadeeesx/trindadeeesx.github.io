/** Hearts on pieces and decks, kept only in this browser. */
interface Favorite {
	name: string;
	href: string;
	image: string;
}

const key = 'querubim-favorites';

function load(): Favorite[] {
	try {
		return JSON.parse(localStorage.getItem(key) ?? '[]') as Favorite[];
	} catch {
		return [];
	}
}

let favorites = load();

function row({ name, href, image }: Favorite) {
	const item = document.createElement('li');
	const link = document.createElement('a');
	link.href = href;
	const picture = document.createElement('img');
	picture.src = image;
	picture.alt = '';
	link.append(picture, name);
	const remove = document.createElement('button');
	remove.type = 'button';
	remove.textContent = 'Tirar';
	remove.setAttribute('aria-label', `Tirar ${name} dos favoritos`);
	remove.addEventListener('click', () => {
		favorites = favorites.filter((other) => other.name !== name);
		save();
	});
	item.append(link, remove);
	return item;
}

function render() {
	document.querySelectorAll<HTMLElement>('[data-fav]').forEach((button) => {
		const on = favorites.some((favorite) => favorite.name === button.dataset.fav);
		button.setAttribute('aria-pressed', String(on));
	});
	document.querySelectorAll('[data-fav-list]').forEach((list) => {
		list.replaceChildren(...favorites.map(row));
	});
	document.querySelectorAll('[data-fav-empty]').forEach((element) => {
		element.toggleAttribute('hidden', favorites.length > 0);
	});
}

function save() {
	localStorage.setItem(key, JSON.stringify(favorites));
	render();
}

document.querySelectorAll<HTMLButtonElement>('[data-fav]').forEach((button) => {
	button.addEventListener('click', () => {
		const { fav: name = '', href = '', image = '' } = button.dataset;
		favorites = favorites.some((favorite) => favorite.name === name)
			? favorites.filter((favorite) => favorite.name !== name)
			: [...favorites, { name, href, image }];
		save();
	});
});
render();

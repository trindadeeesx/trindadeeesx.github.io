// Mobile menu: the hamburger opens and closes the nav; picking a link closes it.
const header = document.querySelector<HTMLElement>('[data-site-header]');
const toggle = header?.querySelector<HTMLButtonElement>('[data-menu-toggle]');

if (header && toggle) {
	const setOpen = (open: boolean): void => {
		header.classList.toggle('is-open', open);
		toggle.setAttribute('aria-expanded', String(open));
		toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
	};

	toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
	for (const link of header.querySelectorAll('[data-mobile-nav] a')) {
		link.addEventListener('click', () => setOpen(false));
	}
}

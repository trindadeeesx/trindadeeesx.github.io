// Site menu. On small screens the hamburger opens the whole nav; the groups (Serviços, Para quem)
// are native <details>, and here they learn to close on Escape, on a click outside and on a link.
const header = document.querySelector<HTMLElement>('[data-site-header]');
const toggle = header?.querySelector<HTMLButtonElement>('[data-menu-toggle]');

if (header && toggle) {
	const groups = [...header.querySelectorAll<HTMLDetailsElement>('[data-menu-group]')];
	const closeGroups = (): void => {
		for (const group of groups) group.open = false;
	};
	const setOpen = (open: boolean): void => {
		header.classList.toggle('is-open', open);
		toggle.setAttribute('aria-expanded', String(open));
		toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
	};

	toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));

	document.addEventListener('click', (event) => {
		const target = event.target as Element;
		if (target.closest('[data-main-nav] a')) setOpen(false);
		if (!target.closest('[data-menu-group]') || target.closest('a')) closeGroups();
	});

	document.addEventListener('keydown', (event) => {
		if (event.key !== 'Escape') return;
		const open = groups.find((group) => group.open);
		if (open) {
			open.open = false;
			open.querySelector('summary')?.focus();
		} else if (header.classList.contains('is-open')) {
			setOpen(false);
			toggle.focus();
		}
	});
}

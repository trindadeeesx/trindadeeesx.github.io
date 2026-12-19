(() => {
	// menu do celular
	const header = document.querySelector(".site-header");
	const toggle = document.querySelector(".menu-toggle");
	const setOpen = (open) => {
		header.classList.toggle("open", open);
		toggle.setAttribute("aria-expanded", String(open));
		toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
	};
	toggle.addEventListener("click", () => setOpen(!header.classList.contains("open")));
	document.querySelectorAll(".nav-mobile a").forEach((a) => a.addEventListener("click", () => setOpen(false)));

	// abas do cardápio (setas do teclado funcionam)
	const tabs = [...document.querySelectorAll('[role="tab"]')];
	const select = (tab) => {
		tabs.forEach((t) => {
			const on = t === tab;
			t.setAttribute("aria-selected", String(on));
			t.tabIndex = on ? 0 : -1;
			document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
		});
	};
	tabs.forEach((tab, i) => {
		tab.addEventListener("click", () => select(tab));
		tab.addEventListener("keydown", (e) => {
			const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
			if (!step) return;
			const next = tabs[(i + step + tabs.length) % tabs.length];
			select(next);
			next.focus();
		});
	});
})();

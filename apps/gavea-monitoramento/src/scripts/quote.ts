// Coming from another page (?servico=cameras or ?imovel=casa): start with that option marked.
const params = new URLSearchParams(location.search);
for (const name of ['servico', 'imovel']) {
	const wanted = params.get(name);
	if (!wanted) continue;
	const input = document.querySelector<HTMLInputElement>(
		`input[name="${name}"][value="${CSS.escape(wanted)}"]`,
	);
	if (input) input.checked = true;
}

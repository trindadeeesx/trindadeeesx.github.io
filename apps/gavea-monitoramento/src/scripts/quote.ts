// Coming from a service page (?servico=cameras): start with that service ticked.
const wanted = new URLSearchParams(location.search).get('servico');
if (wanted) {
	const input = document.querySelector<HTMLInputElement>(
		`input[name="servico"][value="${CSS.escape(wanted)}"]`,
	);
	if (input) input.checked = true;
}

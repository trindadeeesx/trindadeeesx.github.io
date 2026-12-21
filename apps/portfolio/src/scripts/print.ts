// The résumé's "download" button opens the print dialog, where the visitor can save it as PDF.
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-print]')) {
	button.addEventListener('click', () => {
		window.print();
	});
}

// The tabs of the property drawing (@trindade/ui/scripts/tabs switches the text) also choose which
// equipment lights up in it.
import '@trindade/ui/scripts/tabs';

for (const explorer of document.querySelectorAll<HTMLElement>('[data-property-explorer]')) {
	const drawing = explorer.querySelector<SVGElement>('[data-property]');
	if (!drawing) continue;
	for (const tab of explorer.querySelectorAll<HTMLElement>('[role="tab"]')) {
		const show = (): void => {
			drawing.dataset['layerOn'] = tab.dataset['layer'] ?? 'all';
		};
		tab.addEventListener('click', show);
		// Arrow keys move the focus along with the selection.
		tab.addEventListener('focus', show);
	}
}

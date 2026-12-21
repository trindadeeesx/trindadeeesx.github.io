// Every account <select> on the page follows the accounts the page knows, keeping its choice.
import { el } from '@trindade/api-console/dom';
import { known, onChange } from '../lib/wallet';
import { typeLabel } from '../lib/words';

const selects = [...document.querySelectorAll<HTMLSelectElement>('[data-account-select]')];

/** Default picks, by select name: Ana pays, the bakery receives. */
const defaults: Record<string, number> = { payerId: 0, payeeId: 2 };

onChange(() => {
	const accounts = known();
	for (const select of selects) {
		const chosen = select.value;
		select.replaceChildren(
			...accounts.map((a) =>
				el('option', { value: a.id }, `${a.holderName} (${typeLabel[a.type].toLowerCase()})`),
			),
		);
		const fallback = accounts[defaults[select.name] ?? 0]?.id ?? '';
		select.value = accounts.some((a) => a.id === chosen) ? chosen : fallback;
	}
});

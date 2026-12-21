// Entry point of the page: one script, so every view shares the same session and API client.
import '@trindade/ui/scripts/tabs';
import { $ } from '@trindade/api-console/dom';
import { current, onChange, signIn, type Who } from '../lib/session';
import { explain } from '../lib/words';
import './backstage';
import './book';
import './mine';
import './race';
import './reception';

const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-sign-in]')];

onChange(() => {
	const session = current();
	for (const button of buttons)
		button.setAttribute('aria-pressed', String(button.dataset.signIn === session?.who));
});

async function enter(as: Who): Promise<void> {
	try {
		await signIn(as);
		// The reception works in its own view; the customer goes back to booking.
		$<HTMLButtonElement>(`[data-tab="${as === 'staff' ? 'recepcao' : 'agendar'}"]`).click();
	} catch (error) {
		$('[data-book-result]').textContent = explain(error);
	}
}

for (const button of buttons) {
	button.addEventListener('click', () => {
		if (button.getAttribute('aria-pressed') === 'true') return;
		void enter(button.dataset.signIn === 'staff' ? 'staff' : 'customer');
	});
}

void signIn('customer');

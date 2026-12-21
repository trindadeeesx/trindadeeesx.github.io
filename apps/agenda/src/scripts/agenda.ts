// Entry point of the page: one script, so every panel shares the same session and API client.
import '@trindade/ui/scripts/tabs';
import './log';
import './book';
import './mine';
import './staff';
import './race';
import './server';
import { current, onChange, signIn, type Who } from '../lib/session';
import { explain } from '../lib/words';
import { $ } from './dom';

const who = $('[data-session-who]');
const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-sign-in]')];

onChange(() => {
	const session = current();
	for (const button of buttons)
		button.setAttribute('aria-pressed', String(button.dataset.signIn === session?.who));
	who.textContent = session
		? `Você entrou como ${session.name} (${session.who === 'customer' ? 'cliente' : 'equipe'}).`
		: 'Entrando...';
});

async function enter(as: Who): Promise<void> {
	try {
		await signIn(as);
	} catch (error) {
		who.textContent = explain(error);
	}
}

for (const button of buttons) {
	button.addEventListener(
		'click',
		() => void enter(button.dataset.signIn === 'staff' ? 'staff' : 'customer'),
	);
}

void enter('customer');

// The header's account switch: Ana, Bruno or the bakery, as the "trocar de conta" of a bank app.
import { current, demo, onChange, use } from '../lib/wallet';

const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-person]')];

for (const button of buttons) {
	button.addEventListener('click', () => {
		const id = demo[Number(button.dataset.person)];
		if (id) use(id);
	});
}

onChange(() => {
	const id = current()?.id;
	for (const button of buttons)
		button.setAttribute('aria-pressed', String(demo[Number(button.dataset.person)] === id));
});

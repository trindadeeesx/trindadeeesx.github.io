// Size picker on the product page. Nothing is charged: it only adds to the demo bag.
import { addToBag } from './bag';

const form = document.querySelector<HTMLFormElement>('[data-buy-form]');
const message = document.querySelector('[data-buy-message]');

form?.addEventListener('submit', (event) => {
	event.preventDefault();
	if (!message) return;
	const size = new FormData(form).get('tam');
	if (typeof size !== 'string') {
		message.textContent = 'Escolhe um tamanho antes de adicionar.';
		return;
	}
	addToBag();
	message.textContent = `Tamanho ${size} na sacola. Esta loja é demonstrativa, então nada será cobrado.`;
});

// Size picker on the product page. Nothing is charged: it only adds to the demo bag.
import { toast } from '@trindade/ui/scripts/toast';
import { addToBag } from './bag';

const form = document.querySelector<HTMLFormElement>('[data-buy-form]');
const message = document.querySelector('[data-buy-message]');

form?.addEventListener('submit', (event) => {
	event.preventDefault();
	const size = new FormData(form).get('tam');
	if (typeof size !== 'string') {
		if (message) message.textContent = 'Escolhe um tamanho antes de adicionar.';
		return;
	}
	if (message) message.textContent = '';
	addToBag(form.dataset['buyForm'] ?? '', size);
	toast(`${form.dataset['name'] ?? 'Peça'}, tamanho ${size}, na sacola.`);
});

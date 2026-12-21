// "Contas": the cards with balances, the deposit form and the open-account form.
import { $, say } from '@trindade/api-console/dom';
import { deposit, known, onChange, open, randomDocument } from '../lib/wallet';
import { brl, explain, parseAmount, typeLabel } from '../lib/words';
import './selects';

const list = $('[data-accounts]');
const template = $<HTMLTemplateElement>('[data-account-card]');
const depositForm = $<HTMLFormElement>('[data-deposit-form]');
const depositAnswer = $('[data-deposit-answer]');
const openForm = $<HTMLFormElement>('[data-open-form]');
const openAnswer = $('[data-open-answer]');
const documentField = $<HTMLInputElement>('[data-document]');

documentField.value = randomDocument('PERSONAL');

export function showSetupError(text: string): void {
	list.replaceChildren();
	const item = document.createElement('li');
	item.textContent = text;
	list.append(item);
}

onChange(() => {
	list.replaceChildren(
		...known().map((account) => {
			const card = template.content.firstElementChild?.cloneNode(true) as HTMLElement;
			$('[data-name]', card).textContent = account.holderName;
			$('[data-type]', card).textContent = typeLabel[account.type];
			$('[data-id]', card).textContent = account.id.slice(0, 8);
			$('[data-balance]', card).textContent = brl(account.balance);
			return card;
		}),
	);
});

function value(form: HTMLFormElement, name: string): string {
	return (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement).value;
}

depositForm.addEventListener('submit', (event) => {
	event.preventDefault();
	void (async () => {
		try {
			const transfer = await deposit(
				value(depositForm, 'accountId'),
				parseAmount(value(depositForm, 'amount')),
			);
			say(depositAnswer, `Depósito de ${brl(transfer.amount)} feito (201).`, 'ok');
		} catch (error) {
			say(depositAnswer, explain(error));
		}
	})();
});

openForm.addEventListener('submit', (event) => {
	event.preventDefault();
	void (async () => {
		const type = value(openForm, 'type') === 'MERCHANT' ? 'MERCHANT' : 'PERSONAL';
		try {
			const account = await open(
				value(openForm, 'holderName'),
				value(openForm, 'document'),
				value(openForm, 'email'),
				type,
			);
			say(openAnswer, `Conta de ${account.holderName} aberta com saldo zero (201).`, 'ok');
			documentField.value = randomDocument(type);
		} catch (error) {
			say(openAnswer, explain(error));
		}
	})();
});

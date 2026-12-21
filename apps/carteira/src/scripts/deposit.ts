// "Depositar": a dialog that puts money into the account in use, from the bank's cash-in account.
import { $, say } from '@trindade/api-console/dom';
import { current, deposit } from '../lib/wallet';
import { brl, explain, firstName, parseAmount } from '../lib/words';

const dialog = $<HTMLDialogElement>('[data-deposit]');
const form = $<HTMLFormElement>('[data-deposit-form]');
const amount = $<HTMLInputElement>('input[name="amount"]', form);
const answer = $('[data-deposit-answer]');

$('[data-deposit-open]').addEventListener('click', () => {
	const account = current();
	if (!account) return;
	$('[data-deposit-who]').textContent = account.holderName;
	amount.value = '';
	answer.textContent = '';
	dialog.showModal();
});

$('[data-deposit-close]').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
	if (event.target === dialog) dialog.close();
});

for (const button of form.querySelectorAll<HTMLButtonElement>('[data-deposit-quick]')) {
	button.addEventListener('click', () => {
		amount.value = button.dataset.depositQuick ?? '';
		amount.focus();
	});
}

form.addEventListener('submit', (event) => {
	event.preventDefault();
	void (async () => {
		const account = current();
		if (!account) return;
		try {
			const made = await deposit(account.id, parseAmount(amount.value));
			dialog.close();
			$('[data-hello]').textContent =
				`Depósito de ${brl(made.amount)} feito, ${firstName(account.holderName)}.`;
		} catch (error) {
			say(answer, explain(error));
		}
	})();
});

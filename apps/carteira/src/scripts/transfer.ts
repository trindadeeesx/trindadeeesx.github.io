// "Transferir" in three steps: the form, the review and the receipt. The Idempotency-Key is made
// at the review, so every send of that same transfer (a double tap, the resend after a dropped
// connection) carries it, and the API moves the money only once.
import { $, el, say } from '@trindade/api-console/dom';
import { api } from '../lib/api/client';
import type { TransferResponse } from '../lib/api/types';
import { account, current, demo, nameOf, onChange, refresh, transfers } from '../lib/wallet';
import { authentication, brl, dateTime, explain, firstName, parseAmount } from '../lib/words';

const form = $<HTMLFormElement>('[data-transfer-form]');
const contacts = $('[data-contacts]', form);
const amount = $<HTMLInputElement>('input[name="amount"]', form);
const available = $('[data-available]', form);
const formAnswer = $('[data-transfer-answer]');
const review = $('[data-review]');
const reviewAnswer = $('[data-review-answer]');
const confirm = $<HTMLButtonElement>('[data-confirm]');
const done = $('[data-done]');
const resendAnswer = $('[data-resend-answer]');
const merchantNote = $('[data-merchant]');

interface Pending {
	key: string;
	payerId: string;
	payeeId: string;
	amount: number;
}

let pending: Pending | null = null;
let drawnFor = '';

function show(step: 'form' | 'review' | 'done'): void {
	const merchant = current()?.type === 'MERCHANT';
	merchantNote.hidden = !merchant;
	form.hidden = merchant || step !== 'form';
	review.hidden = merchant || step !== 'review';
	done.hidden = merchant || step !== 'done';
}

function drawContacts(payerId: string): void {
	contacts.replaceChildren(
		...demo
			.filter((id) => id !== payerId)
			.map((id, index) => {
				const other = account(id);
				const input = el('input', { type: 'radio', name: 'payeeId', value: id });
				if (index === 0) input.checked = true;
				return el(
					'label',
					{},
					input,
					el('span', { class: 'face', 'aria-hidden': 'true' }, nameOf(id).charAt(0)),
					el(
						'span',
						{},
						el('strong', {}, nameOf(id)),
						el('small', {}, other?.type === 'MERCHANT' ? 'Loja' : 'Pessoa'),
					),
				);
			}),
	);
}

onChange(() => {
	const payer = current();
	if (!payer) return;
	available.textContent = `Disponível: ${brl(payer.balance)}`;
	if (payer.id === drawnFor) return;
	// Another account in use: a fresh form for it.
	drawnFor = payer.id;
	drawContacts(payer.id);
	amount.value = '';
	formAnswer.textContent = '';
	pending = null;
	show('form');
});

for (const button of form.querySelectorAll<HTMLButtonElement>('[data-quick]')) {
	button.addEventListener('click', () => {
		amount.value = button.dataset.quick ?? '';
		amount.focus();
	});
}

form.addEventListener('submit', (event) => {
	event.preventDefault();
	const payer = current();
	const payeeId = form.querySelector<HTMLInputElement>('input[name="payeeId"]:checked')?.value;
	const value = parseAmount(amount.value);
	if (!payer || !payeeId) return;
	if (!(value > 0)) {
		say(formAnswer, 'Digite quanto quer transferir.');
		amount.focus();
		return;
	}
	formAnswer.textContent = '';
	reviewAnswer.textContent = '';
	pending = { key: crypto.randomUUID(), payerId: payer.id, payeeId, amount: value };
	$('[data-review-amount]').textContent = brl(value);
	$('[data-review-to]').textContent = nameOf(payeeId);
	$('[data-review-from]').textContent = firstName(payer.holderName);
	confirm.disabled = false;
	show('review');
	confirm.focus();
});

$('[data-back]').addEventListener('click', () => {
	show('form');
	amount.focus();
});

async function send(request: Pending): Promise<{ replayed: boolean; transfer: TransferResponse }> {
	const response = await api.exchange({
		method: 'POST',
		path: '/api/v1/transfers',
		headers: { 'Idempotency-Key': request.key },
		body: { payerId: request.payerId, payeeId: request.payeeId, amount: request.amount },
	});
	const transfer = response.body as TransferResponse;
	transfers.set(transfer.id, transfer);
	await refresh(request.payerId, request.payeeId);
	return { replayed: response.headers['Idempotent-Replayed'] === 'true', transfer };
}

function fillReceipt(transfer: TransferResponse): void {
	$('[data-slip-amount]').textContent = brl(transfer.amount);
	$('[data-slip-from]').textContent = nameOf(transfer.payerId);
	$('[data-slip-to]').textContent = nameOf(transfer.payeeId);
	$('[data-slip-when]').textContent = dateTime(transfer.createdAt);
	$('[data-slip-code]').textContent = authentication(transfer.id);
}

confirm.addEventListener('click', () => {
	const request = pending;
	if (!request) return;
	confirm.disabled = true;
	void (async () => {
		try {
			const { transfer } = await send(request);
			fillReceipt(transfer);
			resendAnswer.textContent = '';
			show('done');
			$<HTMLElement>('#comprovante-titulo').focus();
		} catch (error) {
			say(reviewAnswer, explain(error));
			await refresh(request.payerId).catch(() => undefined);
		}
	})();
});

$('[data-resend]').addEventListener('click', () => {
	const request = pending;
	if (!request) return;
	void (async () => {
		try {
			const { replayed } = await send(request);
			const balance = brl(account(request.payerId)?.balance ?? 0);
			say(
				resendAnswer,
				replayed
					? `O banco reconheceu o pedido repetido e não transferiu de novo. O saldo continua ${balance}.`
					: `O pedido foi aceito. Saldo agora: ${balance}.`,
				'ok',
			);
		} catch (error) {
			say(resendAnswer, explain(error));
		}
	})();
});

$('[data-again]').addEventListener('click', () => {
	pending = null;
	amount.value = '';
	show('form');
	amount.focus();
});

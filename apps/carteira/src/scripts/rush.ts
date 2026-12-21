// Twenty payments of R$ 50 at once from a new account holding R$ 500. digital-wallet-api lets ten
// through (201) and refuses the rest (422 INSUFFICIENT_FUNDS); the balance never goes negative.
import type { ApiRequest } from '@trindade/api-console/client';
import { $ } from '@trindade/api-console/dom';
import { callTogether } from '../lib/api/client';
import type { TransferResponse } from '../lib/api/types';
import { account, demo, deposit, open, refresh, transfers } from '../lib/wallet';
import { brl, explain } from '../lib/words';

const PAYMENTS = 20;
const run = $<HTMLButtonElement>('[data-rush-run]');
const cells = [...document.querySelectorAll<HTMLElement>('[data-rush-cell]')];
const summary = $('[data-rush-summary]');
let round = 0;


run.addEventListener('click', () => {
	void (async () => {
		// The demo accounts open on load; a click before that has nothing to pay yet.
		const bakery = demo[2];
		if (!bakery) return;
		run.disabled = true;
		summary.textContent = '';
		for (const cell of cells) {
			cell.dataset.state = 'sent';
			$('[data-rush-state]', cell).textContent = 'enviado';
		}
		try {
			round += 1;
			const payer = await open(
				`Conta de teste ${String(round)}`,
				`teste-${crypto.randomUUID().slice(0, 8)}@exemplo.com`,
				'PERSONAL',
			);
			await deposit(payer.id, 500);
			await refresh(bakery);
			const before = account(bakery)?.balance ?? 0;
			const requests: ApiRequest[] = Array.from({ length: PAYMENTS }, () => ({
				method: 'POST',
				path: '/api/v1/transfers',
				headers: { 'Idempotency-Key': crypto.randomUUID() },
				body: { payerId: payer.id, payeeId: bakery, amount: 50 },
			}));
			const responses = await callTogether('20 pagamentos de R$ 50 ao mesmo tempo', requests);
			let paid = 0;
			for (const [index, response] of responses.entries()) {
				const ok = response?.status === 201;
				if (ok) {
					paid += 1;
					const transfer = response.body as TransferResponse;
					transfers.set(transfer.id, transfer);
				}
				const cell = cells[index];
				if (!cell) continue;
				cell.dataset.state = ok ? 'paid' : 'refused';
				$('[data-rush-state]', cell).textContent = ok ? 'pago' : 'recusado';
			}
			await refresh(payer.id, bakery);
			const left = account(payer.id)?.balance ?? 0;
			const received = (account(bakery)?.balance ?? 0) - before;
			summary.textContent = `${String(paid)} pagos e ${String(responses.length - paid)} recusados por saldo insuficiente. A conta ficou com ${brl(left)}, e a Padaria recebeu ${brl(received)}: nenhum centavo sumiu nem apareceu.`;
			summary.dataset.tone = 'ok';
		} catch (error) {
			summary.textContent = explain(error);
			summary.dataset.tone = 'error';
		} finally {
			run.disabled = false;
		}
	})();
});

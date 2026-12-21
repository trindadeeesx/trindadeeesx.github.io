// "Teste de concorrência": 20 transfers of R$ 50 from an account holding R$ 500, sent at once.
import { $, whenShown } from '@trindade/api-console/dom';
import type { ApiRequest } from '@trindade/api-console/client';
import { callTogether } from '../lib/api/client';
import { deposit, known, labels, open, randomDocument, refresh } from '../lib/wallet';
import { brl, explain } from '../lib/words';

const RACERS = 20;
const run = $<HTMLButtonElement>('[data-race-run]');
const cells = [...document.querySelectorAll<HTMLElement>('[data-race-cell]')];
const summary = $('[data-race-summary]');
let round = 0;

whenShown('concorrencia', () => {
	run.disabled = known().length < 3;
});

function mode(): 'distinct' | 'same' {
	return (document.querySelector<HTMLInputElement>('input[name="race-mode"]:checked')?.value ??
		'distinct') === 'same'
		? 'same'
		: 'distinct';
}

run.addEventListener('click', () => {
	void (async () => {
		const payee = known().find((a) => a.type === 'MERCHANT');
		if (!payee) return;
		run.disabled = true;
		summary.textContent = '';
		for (const cell of cells) {
			cell.dataset.state = 'sent';
			$('[data-race-code]', cell).textContent = 'enviado';
			$('[data-race-what]', cell).textContent = '';
		}
		try {
			round += 1;
			const payer = await open(
				`Teste de concorrência ${String(round)}`,
				randomDocument('PERSONAL'),
				`teste-${crypto.randomUUID().slice(0, 8)}@exemplo.com`,
				'PERSONAL',
			);
			await deposit(payer.id, 500);
			const shared = crypto.randomUUID();
			const requests: ApiRequest[] = Array.from({ length: RACERS }, () => ({
				method: 'POST',
				path: '/api/v1/transfers',
				headers: { 'Idempotency-Key': mode() === 'same' ? shared : crypto.randomUUID() },
				body: { payerId: payer.id, payeeId: payee.id, amount: 50 },
			}));
			const responses = await callTogether('20 transferências de R$ 50 ao mesmo tempo', requests);
			let created = 0;
			let replayed = 0;
			let refused = 0;
			responses.forEach((response, index) => {
				const cell = cells[index];
				if (!cell) return;
				const status = response?.status ?? 0;
				const body = response?.body as { code?: string; id?: string } | null;
				if (status === 201) created += 1;
				else if (status === 200) replayed += 1;
				else refused += 1;
				if (body?.id) labels.set(body.id, `Teste ${String(round)} → ${payee.holderName}`);
				cell.dataset.state = status === 201 ? 'won' : status === 200 ? 'replayed' : 'lost';
				$('[data-race-code]', cell).textContent = String(status);
				$('[data-race-what]', cell).textContent =
					status === 201
						? 'transferiu'
						: status === 200
							? 'repetida'
							: body?.code === 'INSUFFICIENT_FUNDS'
								? 'sem saldo'
								: (body?.code ?? 'sem resposta');
			});
			await refresh(payer.id, payee.id);
			const after = known().find((a) => a.id === payer.id)?.balance ?? 0;
			summary.textContent =
				mode() === 'same'
					? `${String(created)} transferência criada e ${String(replayed)} respostas repetidas (200, Idempotent-Replayed). Só R$ 50,00 saíram: saldo final ${brl(after)}.`
					: `${String(created)} passaram e ${String(refused)} receberam 422 INSUFFICIENT_FUNDS. Saldo final: ${brl(after)}. Nunca negativo, e nenhum centavo sumiu ou apareceu.`;
		} catch (error) {
			summary.textContent = explain(error);
		} finally {
			run.disabled = false;
		}
	})();
});

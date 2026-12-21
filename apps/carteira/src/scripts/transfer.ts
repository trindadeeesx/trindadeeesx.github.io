// "Transferir": a transfer with its Idempotency-Key, and the two retries that show what it is for.
import { $, say } from '@trindade/api-console/dom';
import { api } from '../lib/api/client';
import type { TransferResponse } from '../lib/api/types';
import { known, labels, nameOf, refresh } from '../lib/wallet';
import { brl, explain, parseAmount } from '../lib/words';

const form = $<HTMLFormElement>('[data-transfer-form]');
const keyText = $('[data-key]');
const answer = $('[data-transfer-answer]');
const retry = $('[data-retry]');
let key = crypto.randomUUID();
let last: { key: string; payerId: string; payeeId: string; amount: number } | null = null;

function showKey(): void {
	keyText.textContent = key;
}

function field(name: string): string {
	return (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement).value;
}

function balanceOf(id: string): string {
	const account = known().find((a) => a.id === id);
	return account ? `${account.holderName}: ${brl(account.balance)}` : '';
}

async function send(
	request: NonNullable<typeof last>,
): Promise<{ status: number; replayed: boolean; body: TransferResponse }> {
	const response = await api.exchange({
		method: 'POST',
		path: '/api/v1/transfers',
		headers: { 'Idempotency-Key': request.key },
		body: { payerId: request.payerId, payeeId: request.payeeId, amount: request.amount },
	});
	return {
		status: response.status,
		replayed: response.headers['Idempotent-Replayed'] === 'true',
		body: response.body as TransferResponse,
	};
}

async function settle(request: NonNullable<typeof last>): Promise<string> {
	await refresh(request.payerId, request.payeeId).catch(() => undefined);
	return `Saldos agora: ${balanceOf(request.payerId)}; ${balanceOf(request.payeeId)}.`;
}

form.addEventListener('submit', (event) => {
	event.preventDefault();
	void (async () => {
		const request = {
			key,
			payerId: field('payerId'),
			payeeId: field('payeeId'),
			amount: parseAmount(field('amount')),
		};
		try {
			const result = await send(request);
			labels.set(result.body.id, `${nameOf(request.payerId)} → ${nameOf(request.payeeId)}`);
			if (result.replayed) {
				say(
					answer,
					`Essa chave já tinha sido usada pra este mesmo pedido: a API devolveu a transferência guardada (200, Idempotent-Replayed) e não moveu nada. Gere outra chave pra uma transferência nova. ${await settle(request)}`,
					'ok',
				);
				return;
			}
			last = request;
			key = crypto.randomUUID();
			showKey();
			retry.hidden = false;
			say(
				answer,
				`Transferência de ${brl(result.body.amount)} feita (201). ${await settle(request)}`,
				'ok',
			);
		} catch (error) {
			say(answer, `${explain(error)} ${await settle(request)}`);
		}
	})();
});

$('[data-new-key]').addEventListener('click', () => {
	key = crypto.randomUUID();
	showKey();
});

$('[data-retry-same]').addEventListener('click', () => {
	void (async () => {
		if (!last) return;
		try {
			const result = await send(last);
			say(
				answer,
				result.replayed
					? `Mesma chave, mesmo pedido: a API devolveu a transferência de antes (${String(result.status)}, Idempotent-Replayed: true). Nenhum centavo se moveu. ${await settle(last)}`
					: `A API respondeu ${String(result.status)}. ${await settle(last)}`,
				'ok',
			);
		} catch (error) {
			say(answer, explain(error));
		}
	})();
});

$('[data-retry-other]').addEventListener('click', () => {
	void (async () => {
		if (!last) return;
		const changed = { ...last, amount: Math.round((last.amount + 1) * 100) / 100 };
		try {
			await send(changed);
			say(answer, 'A API aceitou, o que não devia acontecer.');
		} catch (error) {
			say(answer, `${explain(error)} ${await settle(last)}`);
		}
	})();
});

showKey();

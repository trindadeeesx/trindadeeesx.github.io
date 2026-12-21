// "Extrato": GET /accounts/{id}/statement for the account in use, each line named from the
// transfers this page made.
import { $, el } from '@trindade/api-console/dom';
import { call } from '../lib/api/client';
import type { Page, StatementEntryResponse } from '../lib/api/types';
import { account, current, nameOf, onChange, transfers } from '../lib/wallet';
import { brl, explain, time } from '../lib/words';

const list = $('[data-statement-list]');
const empty = $('[data-statement-empty]');
const who = $('[data-statement-who]');
const more = $('[data-statement-more]');
const SHOWN = 8;
let shown = '';
let request = 0;

function title(entry: StatementEntryResponse): string {
	const transfer = transfers.get(entry.transferId);
	if (!transfer) return 'Movimentação';
	if (transfer.kind === 'DEPOSIT') return 'Depósito';
	// Money going to a shop reads as a payment, on both sides.
	const what = account(transfer.payeeId)?.type === 'MERCHANT' ? 'Pagamento' : 'Transferência';
	return entry.amount < 0
		? `${what} para ${nameOf(transfer.payeeId)}`
		: `${what} de ${nameOf(transfer.payerId)}`;
}

async function load(id: string): Promise<void> {
	const mine = ++request;
	try {
		const page = await call<Page<StatementEntryResponse>>(
			'GET',
			`/api/v1/accounts/${id}/statement?page=0&size=${String(SHOWN)}`,
		);
		if (mine !== request) return;
		empty.hidden = page.content.length > 0;
		more.textContent =
			page.totalElements > SHOWN
				? `As ${String(SHOWN)} mais recentes de ${String(page.totalElements)} movimentações.`
				: '';
		list.replaceChildren(
			...page.content.map((entry) => {
				const way = entry.amount < 0 ? 'out' : 'in';
				return el(
					'li',
					{ 'data-way': way },
					el('span', { class: 'icon', 'aria-hidden': 'true' }, way === 'in' ? '↓' : '↑'),
					el(
						'span',
						{ class: 'what' },
						el('strong', {}, title(entry)),
						el('span', {}, `Hoje, ${time(entry.createdAt)}`),
					),
					el(
						'span',
						{ class: 'money' },
						el(
							'span',
							{ class: 'value' },
							`${way === 'in' ? '+' : '−'} ${brl(Math.abs(entry.amount))}`,
						),
						el('span', { class: 'after' }, `saldo ${brl(entry.balanceAfter)}`),
					),
				);
			}),
		);
	} catch (error) {
		empty.hidden = false;
		empty.textContent = explain(error);
	}
}

onChange(() => {
	const account = current();
	if (!account) return;
	// Many changes a second while the page works; the statement only moves with this balance.
	const key = `${account.id}:${String(account.balance)}`;
	if (key === shown) return;
	shown = key;
	who.textContent = `Conta de ${account.holderName}`;
	void load(account.id);
});

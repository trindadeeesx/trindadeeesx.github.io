// "Extrato": GET /accounts/{id}/statement for the chosen account, when the tab opens or it changes.
import { $, el, whenShown } from '@trindade/api-console/dom';
import { call } from '../lib/api/client';
import type { Page, StatementEntryResponse } from '../lib/api/types';
import { labels } from '../lib/wallet';
import { brl, explain } from '../lib/words';

const select = $<HTMLSelectElement>('[data-statement-account]');
const rows = $('[data-statement-rows]');
const empty = $('[data-statement-empty]');

const time = new Intl.DateTimeFormat('pt-BR', {
	timeZone: 'America/Sao_Paulo',
	hour: '2-digit',
	minute: '2-digit',
	second: '2-digit',
});

async function load(): Promise<void> {
	if (!select.value) return;
	try {
		const page = await call<Page<StatementEntryResponse>>(
			'GET',
			`/api/v1/accounts/${select.value}/statement?page=0&size=50`,
		);
		empty.hidden = page.content.length > 0;
		rows.replaceChildren(
			...page.content.map((entry) =>
				el(
					'tr',
					{},
					el('td', {}, time.format(new Date(entry.createdAt))),
					el(
						'td',
						{},
						labels.get(entry.transferId) ?? `Transferência ${entry.transferId.slice(0, 8)}`,
					),
					el(
						'td',
						{ class: entry.amount < 0 ? 'debit' : 'credit' },
						`${entry.amount < 0 ? '−' : '+'} ${brl(Math.abs(entry.amount))}`,
					),
					el('td', {}, brl(entry.balanceAfter)),
				),
			),
		);
	} catch (error) {
		empty.hidden = false;
		empty.textContent = explain(error);
	}
}

select.addEventListener('change', () => void load());
whenShown('extrato', () => void load());

// "Alertas": where alerts go and what fired. Reloads itself when an event arrives on the stream.
import { $, el, isShown, say, whenShown } from '@trindade/api-console/dom';
import { api } from '../lib/api/client';
import type { AlertConfigResponse, AlertResponse, PagedModel } from '../lib/api/types';
import { company } from '../lib/company';
import { clock, explain } from '../lib/words';

const configs = $('[data-configs]');
const history = $('[data-history]');
const empty = $('[data-history-empty]');
const form = $<HTMLFormElement>('[data-config-form]');
const answer = $('[data-config-answer]');
let seen = new Set<string>();

export async function loadConfigs(): Promise<void> {
	const signed = company();
	if (!signed) return;
	try {
		const list = await api.call<AlertConfigResponse[]>('GET', '/api/v1/alerts/config', {
			token: signed.token,
		});
		configs.replaceChildren(
			...list.map((c) =>
				el(
					'li',
					{},
					el('span', {}, c.destination || '(sem endereço)'),
					el('small', {}, c.type === 'EMAIL' ? 'e-mail' : 'push'),
				),
			),
		);
	} catch (error) {
		say(answer, explain(error));
	}
}

export async function loadHistory(): Promise<void> {
	const signed = company();
	if (!signed) return;
	try {
		const page = await api.call<PagedModel<AlertResponse>>(
			'GET',
			'/api/v1/alerts/history?page=0&size=10',
			{
				token: signed.token,
			},
		);
		empty.hidden = page.content.length > 0;
		const fresh = seen.size > 0;
		history.replaceChildren(
			...page.content.map((a) =>
				el(
					'li',
					fresh && !seen.has(a.id) ? { 'data-new': '' } : {},
					el('span', {}, `${a.productName} abaixo do mínimo`),
					el(
						'small',
						{ 'data-status': a.status },
						`${clock(a.triggeredAt)} · ${a.destination} · ${a.status === 'SENT' ? 'enviado' : 'falhou'}`,
					),
				),
			),
		);
		seen = new Set(page.content.map((a) => a.id));
	} catch (error) {
		empty.hidden = false;
		empty.textContent = explain(error);
	}
}

/** Called for every event on the stream. */
export function onStreamEvent(name: string): void {
	if (name === 'config' && isShown('alertas')) void loadConfigs();
	if (name === 'alert') void loadHistory();
}

form.addEventListener('submit', (event) => {
	event.preventDefault();
	const signed = company();
	if (!signed) return;
	const destination = (form.elements.namedItem('destination') as HTMLInputElement).value;
	void (async () => {
		try {
			await api.call('POST', '/api/v1/alerts/config', {
				token: signed.token,
				body: { type: 'EMAIL', destination },
			});
			say(answer, `${destination} vai receber os próximos alertas (201).`, 'ok');
			await loadConfigs();
		} catch (error) {
			say(answer, explain(error));
		}
	})();
});

whenShown('alertas', () => {
	void loadConfigs();
	void loadHistory();
});

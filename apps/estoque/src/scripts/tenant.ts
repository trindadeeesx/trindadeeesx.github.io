// "Outra empresa": a second company asks for the first one's stock with its own token.
import { $, el, whenShown } from '@trindade/api-console/dom';
import { api, ApiFailure } from '../lib/api/client';
import type { PagedModel, ProductResponse } from '../lib/api/types';
import { company, registerCompany, tail } from '../lib/company';
import { explain, quantity } from '../lib/words';
import { products } from './catalog';

const run = $<HTMLButtonElement>('[data-tenant-run]');
const checks = $('[data-tenant-checks]');

whenShown('outra', () => {
	run.disabled = !company() || products.length === 0;
});

function check(title: string, request: string, tone: 'ok' | 'error'): void {
	checks.append(el('li', { 'data-tone': tone }, el('span', {}, title), el('code', {}, request)));
}

async function status(work: () => Promise<unknown>): Promise<number> {
	try {
		await work();
		return 200;
	} catch (error) {
		if (error instanceof ApiFailure) return error.status;
		throw error;
	}
}

run.addEventListener('click', () => {
	const owner = company();
	const target = products.find((p) => p.sku === 'ARR-5KG') ?? products[0];
	if (!owner || !target) return;
	void (async () => {
		run.disabled = true;
		checks.replaceChildren();
		try {
			const end = tail();
			const other = await registerCompany(
				'Mercearia Sambaqui',
				`mercearia-sambaqui-${end}`,
				'Davi Rocha',
				`davi-${end}@exemplo.com`,
			);
			check(
				'A Mercearia Sambaqui se cadastrou e recebeu o token dela (201).',
				'POST /api/v1/auth/register',
				'ok',
			);

			const list = await api.call<PagedModel<ProductResponse>>(
				'GET',
				'/api/v1/products?page=0&size=50',
				{
					token: other.token,
				},
			);
			check(
				`Com o token da Mercearia, a lista de produtos vem com ${String(list.content.length)} itens.`,
				'GET /api/v1/products',
				list.content.length === 0 ? 'ok' : 'error',
			);

			const read = await status(() =>
				api.call('GET', `/api/v1/products/${target.id}`, { token: other.token }),
			);
			check(
				read === 404
					? `Pedindo o "${target.name}" do Armazém pelo id: 404, como se ele não existisse.`
					: `Pedindo o produto do Armazém pelo id: ${String(read)}.`,
				`GET /api/v1/products/${target.id}`,
				read === 404 ? 'ok' : 'error',
			);

			const write = await status(() =>
				api.call('POST', `/api/v1/products/${target.id}/movements`, {
					token: other.token,
					body: { type: 'EXIT', quantity: 1, reason: 'Teste de outra empresa' },
				}),
			);
			check(
				write === 404
					? 'Tentando dar saída nesse produto: 404 de novo, e nada é gravado.'
					: `Tentando dar saída nesse produto: ${String(write)}.`,
				`POST /api/v1/products/${target.id}/movements`,
				write === 404 ? 'ok' : 'error',
			);

			const mine = await api.call<ProductResponse>('GET', `/api/v1/products/${target.id}`, {
				token: owner.token,
			});
			check(
				`Com o token do Armazém, o produto continua lá, com ${quantity(mine.currentStock, mine.unit)}.`,
				`GET /api/v1/products/${target.id}`,
				mine.currentStock === target.currentStock ? 'ok' : 'error',
			);
		} catch (error) {
			check(explain(error), '', 'error');
		} finally {
			run.disabled = false;
		}
	})();
});

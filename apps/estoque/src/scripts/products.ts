// "Produtos": the list (from catalog.ts) and the form that creates a product.
import { $, say } from '@trindade/api-console/dom';
import { api, ApiFailure } from '../lib/api/client';
import type { ProductResponse } from '../lib/api/types';
import { company } from '../lib/company';
import { explain, parseNumber } from '../lib/words';
import { loadProducts } from './catalog';

const form = $<HTMLFormElement>('[data-product-form]');
const answer = $('[data-product-answer]');

form.addEventListener('submit', (event) => {
	event.preventDefault();
	const signed = company();
	if (!signed) return;
	const field = (name: string): string => (form.elements.namedItem(name) as HTMLInputElement).value;
	void (async () => {
		try {
			const product = await api.call<ProductResponse>('POST', '/api/v1/products', {
				token: signed.token,
				body: {
					name: field('name'),
					sku: field('sku'),
					unit: field('unit'),
					minStock: parseNumber(field('minStock')),
				},
			});
			say(
				answer,
				`${product.name} cadastrado com estoque zero (201). Dê entrada na aba Movimentar.`,
				'ok',
			);
			await loadProducts();
		} catch (error) {
			const repeated = error instanceof ApiFailure && error.status === 409;
			say(answer, `${explain(error)}${repeated ? ' Troque o SKU pra cadastrar outro.' : ''}`);
		}
	})();
});

// The company's products, shared by the panels: the list with its gauges and the product select.
import { $, el } from '@trindade/api-console/dom';
import { api } from '../lib/api/client';
import type { PagedModel, ProductResponse } from '../lib/api/types';
import { company } from '../lib/company';
import { explain, quantity } from '../lib/words';

const list = $('[data-products]');
const template = $<HTMLTemplateElement>('[data-product-row]');
const select = $<HTMLSelectElement>('[data-product-select]');
export let products: ProductResponse[] = [];

function row(product: ProductResponse): HTMLElement {
	const item = template.content.firstElementChild?.cloneNode(true) as HTMLElement;
	const scale = Math.max(product.currentStock, product.minStock * 2, 1);
	$('[data-name]', item).textContent = product.name;
	$('[data-sku]', item).textContent = product.sku;
	$('[data-fill]', item).style.width = `${String((product.currentStock / scale) * 100)}%`;
	$('[data-min]', item).style.left = `${String((product.minStock / scale) * 100)}%`;
	$('[data-stock]', item).textContent = quantity(product.currentStock, product.unit);
	$('[data-minimum]', item).textContent = `mínimo ${quantity(product.minStock)}`;
	if (product.critical) item.dataset.critical = '';
	return item;
}

export async function loadProducts(): Promise<void> {
	const signed = company();
	if (!signed) return;
	try {
		const page = await api.call<PagedModel<ProductResponse>>(
			'GET',
			'/api/v1/products?page=0&size=50',
			{
				token: signed.token,
			},
		);
		products = page.content;
		list.replaceChildren(...products.map(row));
		list.removeAttribute('aria-busy');
		const chosen = select.value;
		select.replaceChildren(...products.map((p) => el('option', { value: p.id }, p.name)));
		const oil = products.find((p) => p.sku === 'OLE-900');
		select.value = products.some((p) => p.id === chosen)
			? chosen
			: (oil?.id ?? products[0]?.id ?? '');
	} catch (error) {
		list.replaceChildren(el('li', {}, explain(error)));
	}
}

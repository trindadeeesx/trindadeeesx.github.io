// "Movimentar": POST /products/{id}/movements, and the company's latest movements.
import { $, el, say, whenShown } from '@trindade/api-console/dom';
import { api } from '../lib/api/client';
import type { MovementResponse, PagedModel } from '../lib/api/types';
import { company } from '../lib/company';
import { clock, explain, movementLabel, parseNumber, quantity } from '../lib/words';
import { loadProducts, products } from './catalog';
import { alertsSince } from './live';

const form = $<HTMLFormElement>('[data-move-form]');
const answer = $('[data-move-answer]');
const moves = $('[data-moves]');

export async function loadMoves(): Promise<void> {
	const signed = company();
	if (!signed) return;
	try {
		const page = await api.call<PagedModel<MovementResponse>>(
			'GET',
			'/api/v1/movements?page=0&size=8',
			{
				token: signed.token,
			},
		);
		moves.replaceChildren(
			...page.content.map((m) => {
				const unit = products.find((p) => p.id === m.productId)?.unit;
				return el(
					'li',
					{},
					el('span', { class: 'at' }, clock(m.createdAt)),
					el(
						'span',
						{},
						`${movementLabel[m.type]} de ${quantity(m.quantity, unit)}: ${m.productName}`,
						el('small', {}, [m.reason, m.performedBy].filter(Boolean).join(' · ')),
					),
					el('span', { class: 'change' }, `${quantity(m.stockBefore)} → ${quantity(m.stockAfter)}`),
				);
			}),
		);
	} catch (error) {
		moves.replaceChildren(el('li', {}, explain(error)));
	}
}

function pause(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

form.addEventListener('submit', (event) => {
	event.preventDefault();
	const signed = company();
	if (!signed) return;
	const field = (name: string): string => (form.elements.namedItem(name) as HTMLInputElement).value;
	const type = (form.elements.namedItem('type') as RadioNodeList).value;
	void (async () => {
		const before = alertsSince();
		try {
			const m = await api.call<MovementResponse>(
				'POST',
				`/api/v1/products/${field('productId')}/movements`,
				{
					token: signed.token,
					body: { type, quantity: parseNumber(field('quantity')), reason: field('reason') },
				},
			);
			const product = products.find((p) => p.id === m.productId);
			const text = `${movementLabel[m.type]} gravada (201): ${m.productName} foi de ${quantity(m.stockBefore)} pra ${quantity(m.stockAfter, product?.unit)}.`;
			say(answer, text, 'ok');
			await loadProducts();
			void loadMoves();
			if (product && m.stockAfter < product.minStock) {
				say(
					answer,
					`${text} Ficou abaixo do mínimo (${quantity(product.minStock)}). Esperando o alerta...`,
					'ok',
				);
				await pause(1500);
				say(
					answer,
					alertsSince() > before
						? `${text} Ficou abaixo do mínimo e o alerta disparou: chegou um evento "alert" pelo stream. Veja na aba Alertas.`
						: `${text} Continua abaixo do mínimo, mas o último alerta desse produto foi há menos de 30 minutos, então não disparou de novo.`,
					'ok',
				);
			} else if (product?.critical === false && m.stockBefore < product.minStock) {
				say(answer, `${text} Voltou pro mínimo: a próxima queda dispara um alerta novo.`, 'ok');
			}
		} catch (error) {
			say(answer, explain(error));
		}
	})();
});

whenShown('movimentar', () => void loadMoves());

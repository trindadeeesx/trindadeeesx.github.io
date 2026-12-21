// What the shop knows about each order beyond the API's answer: the API keeps only the e-mail and
// the amount, so the page remembers which piece, how many and which test card went with each id.
import { product } from './catalog';

export interface Placed {
	productId: string;
	quantity: number;
	token: string;
}

const placed = new Map<string, Placed>();

export function remember(orderId: string, details: Placed): void {
	placed.set(orderId, details);
}

export function details(orderId: string): Placed | undefined {
	return placed.get(orderId);
}

/** "Caneca Prainha" or "2 × Tigela Guaraú"; empty for an order this page did not place. */
export function itemLine(orderId: string): string {
	const order = placed.get(orderId);
	const item = order && product(order.productId);
	if (!order || !item) return '';
	return order.quantity > 1 ? `${String(order.quantity)} × ${item.name}` : item.name;
}

// The shop's pieces (src/content/products.json), in the order they are shown.
import products from '../content/products.json';

export type Shape = 'mug' | 'bowl' | 'plate' | 'vase';
export type Glaze = 'celadon' | 'cobalt' | 'oat' | 'iron';

export interface Product {
	order: number;
	id: string;
	name: string;
	shape: Shape;
	glaze: Glaze;
	glazeName: string;
	price: number;
	description: string;
}

export const catalog: Product[] = [...(products as Product[])].sort((a, b) => a.order - b.order);

export function product(id: string): Product | undefined {
	return catalog.find((item) => item.id === id);
}

import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

/** Coffees by brewing method, plus food. Prices in reais. */
const menu = defineCollection({
	loader: file('src/content/menu.json'),
	schema: z.object({
		order,
		name: z.string(),
		price: z.number(),
		/** Shows "a partir de" before the price. */
		priceFrom: z.boolean().optional(),
		description: z.string(),
	}),
});

/** Cowork passes. */
const passes = defineCollection({
	loader: file('src/content/passes.json'),
	schema: z.object({ order, name: z.string(), price: z.number(), description: z.string() }),
});

/** Opening hours in "Passa aqui". */
const hours = defineCollection({
	loader: file('src/content/hours.json'),
	schema: z.object({ order, label: z.string(), value: z.string() }),
});

export const collections = { menu, passes, hours };

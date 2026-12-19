import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

/** The menu board: one entry per column. Prices in reais. */
const menu = defineCollection({
	loader: file('src/content/menu.json'),
	schema: z.object({
		order,
		title: z.string(),
		items: z.array(
			z.object({
				name: z.string(),
				detail: z.string().optional(),
				price: z.number(),
			}),
		),
	}),
});

/** Beach umbrella packages ("Combo areia"). */
const combos = defineCollection({
	loader: file('src/content/combos.json'),
	schema: z.object({
		order,
		name: z.string(),
		price: z.number(),
		note: z.string(),
		includes: z.array(z.string()),
	}),
});

/** Opening hours and payment info in "Onde a gente fica". */
const hours = defineCollection({
	loader: file('src/content/hours.json'),
	schema: z.object({
		order,
		label: z.string(),
		value: z.string(),
	}),
});

export const collections = { menu, combos, hours };

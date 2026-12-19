import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

/** Cardápio: one entry per tab, in display order. Prices in reais. */
const menu = defineCollection({
	loader: file('src/content/menu.json'),
	schema: z.object({
		order,
		label: z.string(),
		items: z.array(
			z.object({
				name: z.string(),
				price: z.number(),
				description: z.string().optional(),
			}),
		),
		note: z.string().optional(),
	}),
});

/** "Os pratos que fazem a fila na porta": highlighted dishes with photo. */
const favorites = defineCollection({
	loader: file('src/content/favorites.json'),
	schema: ({ image }) =>
		z.object({
			order,
			name: z.string(),
			price: z.number(),
			image: image(),
			alt: z.string(),
		}),
});

/** Opening hours shown in "Vem sentar com a gente". */
const hours = defineCollection({
	loader: file('src/content/hours.json'),
	schema: z.object({
		order,
		label: z.string(),
		time: z.string(),
	}),
});

export const collections = { menu, favorites, hours };

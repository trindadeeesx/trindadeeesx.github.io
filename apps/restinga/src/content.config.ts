import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

const category = z.enum(['feminino', 'masculino']);

/**
 * The catalog. One list feeds the home page, the category pages and one
 * static page per product (/produtos/<id>/). The id is the URL slug.
 */
const products = defineCollection({
	loader: file('src/content/products.json'),
	schema: ({ image }) =>
		z.object({
			order,
			name: z.string(),
			category,
			/** Filter chip on the category page ("Vestidos", "Camisas"...). */
			type: z.string(),
			/** In reais, whole numbers. */
			price: z.number().int(),
			image: image(),
			description: z.string(),
			composition: z.string(),
			/** Shown in "Coleção Maresia" on the home page. */
			isNew: z.boolean().default(false),
		}),
});

/** Category pages (/feminino/, /masculino/). The id is the URL slug. */
const categories = defineCollection({
	loader: file('src/content/categories.json'),
	schema: ({ image }) =>
		z.object({
			order,
			title: z.string(),
			metaDescription: z.string(),
			intro: z.string(),
			image: image(),
			alt: z.string(),
		}),
});

export const collections = { products, categories };

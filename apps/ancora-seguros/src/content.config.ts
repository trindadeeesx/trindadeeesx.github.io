import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

const item = z.object({ title: z.string(), description: z.string() });

/** The three insurance pages. The id is the URL slug (/seguro-de-vida/...). */
const products = defineCollection({
	loader: file('src/content/products.json'),
	schema: ({ image }) =>
		z.object({
			order,
			name: z.string(),
			/** One line for the cards on the home page. */
			summary: z.string(),
			title: z.string(),
			intro: z.string(),
			metaDescription: z.string(),
			image: image(),
			alt: z.string(),
			detailsTitle: z.string(),
			details: z.array(item),
			/** "Pra quem faz sentido". */
			fit: z.array(z.string()),
			faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
		}),
});

/** "Como a gente trabalha", in order. */
const steps = defineCollection({
	loader: file('src/content/steps.json'),
	schema: item.extend({ order }),
});

export const collections = { products, steps };

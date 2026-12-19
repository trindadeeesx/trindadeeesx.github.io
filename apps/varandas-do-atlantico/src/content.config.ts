import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

/** Fact sheet strip under the hero. */
const facts = defineCollection({
	loader: file('src/content/facts.json'),
	schema: z.object({ order, value: z.string(), label: z.string() }),
});

/**
 * Floor plans. Each one is a tab in "Escolha a sua planta" and an option
 * in the form ("2 suítes, 78 m²").
 */
const plans = defineCollection({
	loader: file('src/content/plans.json'),
	schema: ({ image }) =>
		z.object({
			order,
			label: z.string(),
			area: z.number(),
			title: z.string(),
			features: z.array(z.string()),
			image: image(),
			alt: z.string(),
		}),
});

/** Distances in "Na orla, perto de tudo". */
const distances = defineCollection({
	loader: file('src/content/distances.json'),
	schema: z.object({ order, place: z.string(), time: z.string() }),
});

export const collections = { facts, plans, distances };

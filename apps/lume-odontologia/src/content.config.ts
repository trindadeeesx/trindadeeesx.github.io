import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

/**
 * Treatments offered: a card on the home page ("Do check-up ao sorriso novo") and a page each at
 * /tratamentos/<slug>/.
 */
const treatments = defineCollection({
	loader: file('src/content/treatments.json'),
	schema: z.object({
		order,
		/** URL of the treatment page. */
		slug: z.string(),
		title: z.string(),
		/** Short text on the home page card. */
		description: z.string(),
		intro: z.string(),
		/** "Como funciona", in order. */
		steps: z.array(z.string()),
		duration: z.string(),
		forWho: z.string(),
		care: z.array(z.string()),
		faq: z.array(z.object({ q: z.string(), a: z.string() })),
	}),
});

/** The three steps of the first visit. */
const steps = defineCollection({
	loader: file('src/content/steps.json'),
	schema: z.object({ order, title: z.string(), description: z.string() }),
});

/** Opening hours and address in "Agende sua avaliação". */
const hours = defineCollection({
	loader: file('src/content/hours.json'),
	schema: z.object({ order, label: z.string(), value: z.string() }),
});

export const collections = { treatments, steps, hours };

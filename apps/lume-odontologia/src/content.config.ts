import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

/** Treatments offered ("Do check-up ao sorriso novo"). */
const treatments = defineCollection({
	loader: file('src/content/treatments.json'),
	schema: z.object({ order, title: z.string(), description: z.string() }),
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

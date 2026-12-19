import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

/** What the company builds ("Desenvolvido por pessoas, para pessoas"). */
const services = defineCollection({
	loader: file('src/content/services.json'),
	schema: z.object({
		order,
		title: z.string(),
		description: z.string(),
		examples: z.array(z.string()),
	}),
});

/** How a project goes, in order. */
const process = defineCollection({
	loader: file('src/content/process.json'),
	schema: z.object({ order, title: z.string(), description: z.string() }),
});

export const collections = { services, process };

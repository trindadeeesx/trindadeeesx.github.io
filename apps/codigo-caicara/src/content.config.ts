import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

/** Course modules, month by month. */
const modules = defineCollection({
	loader: file('src/content/modules.json'),
	schema: z.object({ order, when: z.string(), title: z.string(), description: z.string() }),
});

/** Next class: start date, length, price and place. */
const nextClass = defineCollection({
	loader: file('src/content/next-class.json'),
	schema: z.object({ order, label: z.string(), value: z.string() }),
});

export const collections = { modules, nextClass };

import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();
const hex = z.string().regex(/^#[\da-f]{6}$/);

/** The background is the peel and the ice pop is the pulp: each flavor brings its own colors. */
const flavors = defineCollection({
	loader: file('src/content/flavors.json'),
	schema: ({ image }) =>
		z.object({
			order,
			name: z.string(),
			line: z.string(),
			/** Every ice pop photo has the same frame and outline, so they swap without a jump. */
			image: image(),
			alt: z.string(),
			colors: z.object({
				peel: hex,
				/** Big word and buttons, over the peel. */
				word: hex,
				pulp: hex,
				/** Text over `word`. */
				deep: hex,
			}),
		}),
});

/** What goes in the ice pop, one bite at a time. */
const bites = defineCollection({
	loader: file('src/content/bites.json'),
	schema: ({ image }) => z.object({ order, title: z.string(), text: z.string(), image: image() }),
});

/** Where to find it. */
const stops = defineCollection({
	loader: file('src/content/stops.json'),
	schema: z.object({ order, day: z.string(), place: z.string(), detail: z.string() }),
});

export const collections = { flavors, bites, stops };

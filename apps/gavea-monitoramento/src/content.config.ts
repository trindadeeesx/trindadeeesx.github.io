import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

/** One page per service. The id is the URL slug (/servicos/cameras/...). */
const services = defineCollection({
	loader: file('src/content/services.json'),
	schema: ({ image }) =>
		z.object({
			order,
			name: z.string(),
			/** Label in the menu, where space is short. */
			shortName: z.string(),
			summary: z.string(),
			/** The service's moment in the night told by the home page. */
			night: z.object({ time: z.string(), event: z.string() }),
			title: z.string(),
			intro: z.string(),
			image: image(),
			alt: z.string(),
			parts: z.array(z.object({ title: z.string(), description: z.string() })),
			fit: z.array(z.string()),
			/** What the service does not do, said up front. */
			honest: z.string(),
		}),
});

/** What happens on the home page's example night after the wire is cut, at 2h47. */
const nightLog = defineCollection({
	loader: file('src/content/night-log.json'),
	schema: z.object({ order, time: z.string(), event: z.string(), action: z.string() }),
});

/** From the first visit to the central, in order. */
const steps = defineCollection({
	loader: file('src/content/steps.json'),
	schema: z.object({ order, title: z.string(), description: z.string() }),
});

/** Homes, condos and shops. */
const places = defineCollection({
	loader: file('src/content/places.json'),
	schema: z.object({ order, title: z.string(), description: z.string() }),
});

const questions = defineCollection({
	loader: file('src/content/questions.json'),
	schema: z.object({ order, question: z.string(), answer: z.string() }),
});

export const collections = { services, nightLog, steps, places, questions };

import { defineCollection, reference } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();
const item = z.object({ title: z.string(), description: z.string() });
const question = z.object({ question: z.string(), answer: z.string() });
/** Where a numbered mark goes on the property drawing, in meters (see lib/property/iso.ts). */
const at = z.tuple([z.number(), z.number(), z.number()]);

/** One page per service. The id is the URL slug (/servicos/cameras/) and the layer of the drawing. */
const services = defineCollection({
	loader: file('src/content/services.json'),
	schema: ({ image }) =>
		z.object({
			order,
			name: z.string(),
			summary: z.string(),
			title: z.string(),
			intro: z.string(),
			image: image(),
			alt: z.string(),
			stepsTitle: z.string(),
			steps: z.array(item),
			/** Equipment marked on the house drawing. */
			points: z.array(item.extend({ at })),
			specs: z.array(z.object({ name: z.string(), value: z.string() })),
			compare: z.object({
				without: z.string(),
				with: z.string(),
				rows: z.array(z.object({ topic: z.string(), without: z.string(), with: z.string() })),
			}),
			/** What changes in each kind of property. Keys are ids of `places`. */
			places: z.object({ casa: z.string(), comercio: z.string(), condominio: z.string() }),
			/** Upkeep: what the company does and what stays with the client. */
			ours: z.array(z.string()),
			yours: z.array(z.string()),
			/** What the service does not do, said up front. */
			honest: z.string(),
			questions: z.array(question),
		}),
});

/** Homes, shops and condos, one page each. The id is the URL slug (/para/casa/). */
const places = defineCollection({
	loader: file('src/content/places.json'),
	schema: ({ image }) =>
		z.object({
			order,
			name: z.string(),
			heading: z.string(),
			summary: z.string(),
			title: z.string(),
			intro: z.string(),
			image: image(),
			alt: z.string(),
			scene: z.enum(['house', 'shop', 'condo']),
			/** Text alternative of the drawing. */
			drawing: z.string(),
			weakSpots: z.array(item.extend({ at, service: reference('services') })),
			setups: z.array(item.extend({ services: z.array(reference('services')) })),
			questions: z.array(question),
		}),
});

/** An example night at the central. */
const nightLog = defineCollection({
	loader: file('src/content/night-log.json'),
	schema: z.object({
		order,
		time: z.string(),
		event: z.string(),
		action: z.string(),
		/** "alert" is the entry that needed someone on the street. */
		kind: z.enum(['routine', 'alert']),
	}),
});

/** From the first visit to the central, in order. */
const steps = defineCollection({
	loader: file('src/content/steps.json'),
	schema: item.extend({ order, details: z.array(z.string()) }),
});

/** General questions. Each service and place has its own. */
const questions = defineCollection({
	loader: file('src/content/questions.json'),
	schema: question.extend({ order }),
});

export const collections = { services, places, nightLog, steps, questions };

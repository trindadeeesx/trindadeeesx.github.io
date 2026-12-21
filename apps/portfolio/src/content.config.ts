import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

/** Copy of a case study in one language. */
const caseCopy = z.object({
	title: z.string(),
	/** One line for lists. */
	summary: z.string(),
	/** Why it exists, what it does, the hard part and how it is tested. */
	origin: z.string(),
	what: z.string(),
	hard: z.string(),
	proof: z.string(),
});

/** Back-end case studies: each is a public repo with API docs on its GitHub Pages. */
const cases = defineCollection({
	loader: file('src/content/cases.json'),
	schema: z.object({
		order,
		/** Shown on the home page. */
		pinned: z.boolean(),
		name: z.string(),
		/** Repository under github.com/trindadeeesx; also the path of its API docs. */
		repo: z.string().regex(/^[a-z0-9-]+$/),
		/** Which diagram sits next to the case. */
		demo: z.enum(['pipeline', 'booking', 'ledger', 'stock']),
		/** Path of the project's front-end on this domain (`/agenda/`), once it has one. */
		app: z
			.string()
			.regex(/^\/[a-z0-9-]+\/$/)
			.optional(),
		pt: caseCopy,
		en: caseCopy,
		stack: z.array(z.string()).min(1),
	}),
});

/** Websites listed on the front-end page. */
const projects = defineCollection({
	loader: file('src/content/projects.json'),
	schema: ({ image }) =>
		z
			.object({
				order,
				name: z.string(),
				/** Path on the same domain (`/cantina-mare-alta/`), so links also work on the local server. */
				url: z.string().regex(/^\/[a-z0-9-]+\/$/),
				/** Real client (shown as "Cliente") or a demo of a fictional business. */
				client: z.boolean(),
				/** Shown on the home page. */
				pinned: z.boolean().default(false),
				/** Kind of business, in Portuguese and English. */
				type: z.string(),
				typeEn: z.string(),
				/** Year for clients; demos show "Demonstração". */
				note: z.string(),
				description: z.string(),
				/** 960×600 screenshot of the site's home page. */
				image: image().optional(),
				alt: z.string(),
				altEn: z.string(),
				/** false keeps the project out of the page (e.g. waiting for the client's OK). */
				published: z.boolean().default(true),
			})
			.refine((project) => !project.published || project.image, {
				message: 'A published project needs an image.',
				path: ['image'],
			}),
});

export const collections = { cases, projects };

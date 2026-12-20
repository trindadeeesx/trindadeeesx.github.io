import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Display position. getCollection() sorts by id, so order is explicit. */
const order = z.number().int();

/** Works listed in "Trabalhos". */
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
				/** Kind of business: "Restaurante", "Clínica"... */
				type: z.string(),
				/** Year for clients; demos show "Demonstração". */
				note: z.string(),
				description: z.string(),
				/** 960×600 screenshot of the site's home page. */
				image: image().optional(),
				alt: z.string(),
				/** false keeps the project out of the page (e.g. waiting for the client's OK). */
				published: z.boolean().default(true),
			})
			.refine((project) => !project.published || project.image, {
				message: 'A published project needs an image.',
				path: ['image'],
			}),
});

/** Back-end projects in "Back-end": each is a public GitHub repo with API docs on its Pages. */
const backend = defineCollection({
	loader: file('src/content/backend.json'),
	schema: z.object({
		order,
		name: z.string(),
		/** Repository under github.com/trindadeeesx; also the path of its API docs. */
		repo: z.string().regex(/^[a-z0-9-]+$/),
		/** Domain in a word or two: "Estoque", "Agendamento"... */
		kind: z.string(),
		problem: z.string(),
		highlights: z.array(z.string()).min(1),
		stack: z.array(z.string()).min(1),
	}),
});

/** "O que eu faço". */
const services = defineCollection({
	loader: file('src/content/services.json'),
	schema: z.object({ order, title: z.string(), description: z.string() }),
});

export const collections = { backend, projects, services };

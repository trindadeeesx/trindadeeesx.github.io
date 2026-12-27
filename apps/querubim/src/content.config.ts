import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const order = z.number().int();

/** Deck graphics. Prices in reais; everything here is fictional. */
const decks = defineCollection({
	loader: file('src/content/decks.json'),
	schema: ({ image }) =>
		z.object({ order, name: z.string(), price: z.number(), art: image(), story: z.string() }),
});

/** Wheel sets, each with what it is good for. */
const wheels = defineCollection({
	loader: file('src/content/wheels.json'),
	schema: z.object({
		order,
		name: z.string(),
		color: z.string(),
		size: z.string(),
		hardness: z.string(),
		use: z.string(),
		price: z.number(),
	}),
});

const color = z.enum(['preto', 'osso', 'roxo', 'lima']);

/** The drop. Every color and print has its own picture, named `<file>-<color>[-<print>].jpg`. */
const clothes = defineCollection({
	loader: file('src/content/clothes.json'),
	schema: z.object({
		order,
		name: z.string(),
		detail: z.string(),
		price: z.number(),
		file: z.string(),
		alt: z.string(),
		color,
		colors: z.array(color),
		prints: z
			.array(z.enum(['lisa', 'anjo', 'gargula', 'sol', 'alaude', 'fenix', 'serpente']))
			.optional(),
		sizes: z.array(z.string()),
	}),
});

/** Deck widths and who each one suits. */
const widths = defineCollection({
	loader: file('src/content/widths.json'),
	schema: z.object({ order, width: z.string(), feet: z.string(), use: z.string() }),
});

/** The house legend, one painted scene at a time. */
const legend = defineCollection({
	loader: file('src/content/legend.json'),
	schema: ({ image }) =>
		z.object({
			order,
			title: z.string(),
			text: z.string(),
			turn: z.enum(['rise', 'fall', 'open', 'sweep']),
			film: z.boolean().optional(),
			painting: image(),
			alt: z.string(),
			verse: z.object({ text: z.string(), reference: z.string() }).optional(),
		}),
});

/** The front page shelves: a pick of pieces and decks, by hand. */
const shelves = defineCollection({
	loader: file('src/content/shelves.json'),
	schema: z.object({ order, name: z.string(), pieces: z.array(z.string()) }),
});

/** Fictitious measures, one table for each kind of piece. */
const sizes = defineCollection({
	loader: file('src/content/sizes.json'),
	schema: z.object({
		order,
		columns: z.array(z.string()),
		rows: z.array(z.array(z.string())),
		note: z.string(),
	}),
});

/** Ready-made sets: a chosen deck, chosen wheels, a piece of the drop or a loose part. */
const kits = defineCollection({
	loader: file('src/content/kits.json'),
	schema: z.object({
		order,
		name: z.string(),
		text: z.string(),
		parts: z.array(
			z.discriminatedUnion('kind', [
				z.object({ kind: z.literal('deck') }),
				z.object({ kind: z.literal('wheels') }),
				z.object({ kind: z.literal('piece'), piece: z.string() }),
				z.object({
					kind: z.literal('extra'),
					name: z.string(),
					detail: z.string(),
					price: z.number(),
				}),
			]),
		),
	}),
});

/** Each drop is named after a Renaissance artist: true facts apart from the shop's own tale. */
const drops = defineCollection({
	loader: file('src/content/drops.json'),
	schema: z.object({
		order,
		name: z.string(),
		years: z.string(),
		story: z.array(z.string()),
		house: z.string(),
		sources: z.array(z.object({ label: z.string(), url: z.url() })),
	}),
});

export const collections = {
	drops,
	decks,
	wheels,
	clothes,
	widths,
	legend,
	shelves,
	sizes,
	kits,
};

import type { CollectionEntry } from 'astro:content';

type Colors = CollectionEntry<'flavors'>['data']['colors'];

/** Inline custom properties that paint an element with a flavor. */
export const flavorStyle = ({ peel, word, pulp, deep }: Colors): string =>
	`--peel:${peel};--word:${word};--pulp:${pulp};--deep:${deep}`;

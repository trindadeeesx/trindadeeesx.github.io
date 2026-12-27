import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

const photos = import.meta.glob<ImageMetadata>('../assets/images/clothes/*.jpg', {
	eager: true,
	import: 'default',
});

export const colorNames = { preto: 'Preto', osso: 'Osso', roxo: 'Roxo', lima: 'Lima' } as const;
export const printNames = {
	lisa: 'Lisa',
	anjo: 'Anjo',
	gargula: 'Gárgula',
	sol: 'Sol e Lua',
	alaude: 'Alaúde',
	fenix: 'Fênix',
	serpente: 'Serpente',
} as const;

/** Web address of one picture of the drop, at card size. */
export async function photo(name: string, width = 600) {
	const source = photos[`../assets/images/clothes/${name}.jpg`];
	if (!source) throw new Error(`Falta a foto ${name}.jpg`);
	return (await getImage({ src: source, width, format: 'webp', quality: 76 })).src;
}

import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'departamento-de-discos',
	fonts: [
		googleFont({
			name: 'Tinos',
			cssVariable: '--font-tinos',
			weights: [400, 700],
			fallbacks: ['serif'],
		}),
	],
});

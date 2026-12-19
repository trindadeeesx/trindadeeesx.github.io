import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'quiosque-maresia',
	fonts: [
		googleFont({
			name: 'Lilita One',
			cssVariable: '--font-lilita',
			fallbacks: ['Arial Black', 'sans-serif'],
		}),
		googleFont({
			name: 'Nunito',
			cssVariable: '--font-nunito',
			weights: [400, 600, 800],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
	],
});

import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'gavea-monitoramento',
	fonts: [
		googleFont({
			name: 'Barlow Semi Condensed',
			cssVariable: '--font-barlow-condensed',
			weights: [600],
			fallbacks: ['Arial Narrow', 'sans-serif'],
		}),
		googleFont({
			name: 'Barlow',
			cssVariable: '--font-barlow',
			weights: [400, 600],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
	],
});

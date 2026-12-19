import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'varandas-do-atlantico',
	fonts: [
		googleFont({
			name: 'Marcellus',
			cssVariable: '--font-marcellus',
			fallbacks: ['Georgia', 'serif'],
		}),
		googleFont({
			name: 'Karla',
			cssVariable: '--font-karla',
			weights: [400, 500, 700],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
	],
});

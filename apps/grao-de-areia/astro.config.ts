import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'grao-de-areia',
	fonts: [
		googleFont({
			name: 'Young Serif',
			cssVariable: '--font-young-serif',
			fallbacks: ['Georgia', 'serif'],
		}),
		googleFont({
			name: 'Public Sans',
			cssVariable: '--font-public-sans',
			weights: [400, 500, 600],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
	],
});

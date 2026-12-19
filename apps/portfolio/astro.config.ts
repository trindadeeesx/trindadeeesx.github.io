import { defineSite, googleFont } from '@trindade/astro-config';

// The portfolio is served at the root of trindadeeesx.github.io (no slug).
export default defineSite({
	slug: '',
	fonts: [
		googleFont({
			name: 'Schibsted Grotesk',
			cssVariable: '--font-schibsted',
			weights: [400, 500, 700, 800],
			styles: ['normal', 'italic'],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
	],
});

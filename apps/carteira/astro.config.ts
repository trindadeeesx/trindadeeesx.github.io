import { defineSite, googleFont } from '@trindade/astro-config';

// Front-end for digital-wallet-api (github.com/trindadeeesx/digital-wallet-api), served at /carteira/.
export default defineSite({
	slug: 'carteira',
	fonts: [
		googleFont({
			name: 'Bricolage Grotesque',
			cssVariable: '--font-bricolage',
			weights: [400, 500, 600, 700],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
		googleFont({
			name: 'Spline Sans Mono',
			cssVariable: '--font-spline-mono',
			weights: [400, 500],
			fallbacks: ['ui-monospace', 'monospace'],
		}),
	],
});

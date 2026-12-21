import { defineSite, googleFont } from '@trindade/astro-config';

// Front-end for digital-wallet-api (github.com/trindadeeesx/digital-wallet-api), served at /carteira/.
export default defineSite({
	slug: 'carteira',
	fonts: [
		googleFont({
			name: 'IBM Plex Sans',
			cssVariable: '--font-plex',
			weights: [400, 500, 600, 700],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
		googleFont({
			name: 'IBM Plex Mono',
			cssVariable: '--font-plex-mono',
			weights: [400, 600],
			fallbacks: ['ui-monospace', 'monospace'],
		}),
	],
});

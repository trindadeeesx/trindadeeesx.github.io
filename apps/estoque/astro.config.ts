import { defineSite, googleFont } from '@trindade/astro-config';

// Front-end for stocksentry (github.com/trindadeeesx/stocksentry), served at /estoque/.
export default defineSite({
	slug: 'estoque',
	fonts: [
		googleFont({
			name: 'Archivo',
			cssVariable: '--font-archivo',
			weights: [400, 500, 600, 700],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
		googleFont({
			name: 'Martian Mono',
			cssVariable: '--font-martian',
			weights: [400, 600],
			fallbacks: ['ui-monospace', 'monospace'],
		}),
	],
});

import { defineSite, googleFont } from '@trindade/astro-config';

// Front-end for booking-api (github.com/trindadeeesx/booking-api), served at /agenda/.
export default defineSite({
	slug: 'agenda',
	fonts: [
		googleFont({
			name: 'Instrument Sans',
			cssVariable: '--font-instrument',
			weights: [400, 500, 600, 700],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
		googleFont({
			name: 'JetBrains Mono',
			cssVariable: '--font-jetbrains',
			weights: [400, 600],
			fallbacks: ['ui-monospace', 'monospace'],
		}),
	],
});

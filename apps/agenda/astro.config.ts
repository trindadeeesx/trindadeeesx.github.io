import { defineSite, googleFont } from '@trindade/astro-config';

// Front-end for booking-api (github.com/trindadeeesx/booking-api), served at /agenda/.
export default defineSite({
	slug: 'agenda',
	fonts: [
		googleFont({
			name: 'Bodoni Moda',
			cssVariable: '--font-bodoni',
			weights: [500, 600],
			fallbacks: ['Didot', 'Georgia', 'serif'],
		}),
		googleFont({
			name: 'Hanken Grotesk',
			cssVariable: '--font-hanken',
			weights: [400, 500, 600, 700],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
		googleFont({
			name: 'Red Hat Mono',
			cssVariable: '--font-redhat',
			weights: [400, 500],
			fallbacks: ['ui-monospace', 'monospace'],
		}),
	],
});

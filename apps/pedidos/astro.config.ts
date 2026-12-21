import { defineSite, googleFont } from '@trindade/astro-config';

// Front-end for order-pipeline (github.com/trindadeeesx/order-pipeline), served at /pedidos/.
export default defineSite({
	slug: 'pedidos',
	fonts: [
		googleFont({
			name: 'Schibsted Grotesk',
			cssVariable: '--font-schibsted',
			weights: [400, 500, 600, 700],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
		googleFont({
			name: 'Fira Code',
			cssVariable: '--font-fira',
			weights: [400, 600],
			fallbacks: ['ui-monospace', 'monospace'],
		}),
	],
});

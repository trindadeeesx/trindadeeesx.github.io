import { defineSite, googleFont } from '@trindade/astro-config';

// Front-end for order-pipeline (github.com/trindadeeesx/order-pipeline), served at /pedidos/.
export default defineSite({
	slug: 'pedidos',
	fonts: [
		googleFont({
			name: 'Young Serif',
			cssVariable: '--font-young',
			weights: [400],
			fallbacks: ['Georgia', 'serif'],
		}),
		googleFont({
			name: 'Onest',
			cssVariable: '--font-onest',
			weights: [400, 500, 600, 700],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
	],
});

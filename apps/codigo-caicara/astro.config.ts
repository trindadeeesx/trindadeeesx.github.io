import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'codigo-caicara',
	fonts: [
		googleFont({
			name: 'Sora',
			cssVariable: '--font-sora',
			weights: [500, 600, 700],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
		googleFont({
			name: 'Nunito Sans',
			cssVariable: '--font-nunito-sans',
			weights: [400, 600],
			variableAxis: { opsz: [[6, 12]] },
			fallbacks: ['system-ui', 'sans-serif'],
		}),
	],
});

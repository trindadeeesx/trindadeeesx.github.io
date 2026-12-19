import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'restinga',
	fonts: [
		googleFont({
			name: 'Archivo',
			cssVariable: '--font-archivo',
			weights: ['400 700'],
			variableAxis: { wdth: [[62, 125]] },
			fallbacks: ['system-ui', 'sans-serif'],
		}),
	],
});

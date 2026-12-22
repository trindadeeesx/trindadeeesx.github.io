import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'derrete',
	fonts: [
		// The brand's own letter: its YEAR axis goes from solid (1979) to melted (2050).
		googleFont({
			name: 'Climate Crisis',
			cssVariable: '--font-melting',
			weights: [400],
			variableAxis: { YEAR: [[1979, 2050]] },
			glyphs: 'DERTderte',
			fallbacks: ['Arial Black', 'sans-serif'],
		}),
		googleFont({
			name: 'Gabarito',
			cssVariable: '--font-gabarito',
			weights: ['400 800'],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
	],
});

import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'atalaia-software',
	fonts: [
		googleFont({
			name: 'Bricolage Grotesque',
			cssVariable: '--font-bricolage',
			weights: [400, 500, 700, 800],
			variableAxis: { opsz: [[12, 96]] },
			fallbacks: ['system-ui', 'sans-serif'],
		}),
	],
});

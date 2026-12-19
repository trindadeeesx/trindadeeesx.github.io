import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'lume-odontologia',
	fonts: [
		googleFont({
			name: 'Newsreader',
			cssVariable: '--font-newsreader',
			weights: [400, 500],
			styles: ['normal', 'italic'],
			variableAxis: { opsz: [[6, 72]] },
			fallbacks: ['Georgia', 'serif'],
		}),
		googleFont({
			name: 'Figtree',
			cssVariable: '--font-figtree',
			weights: [400, 500, 600],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
	],
});

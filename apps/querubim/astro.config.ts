import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'querubim',
	fonts: [
		googleFont({
			name: 'Barlow Condensed',
			cssVariable: '--font-barlow',
			weights: [600, 800, 900],
			fallbacks: ['Arial Narrow', 'sans-serif'],
		}),
		googleFont({
			name: 'Cormorant Garamond',
			cssVariable: '--font-cormorant',
			weights: [500, 600],
			styles: ['italic'],
			fallbacks: ['Georgia', 'serif'],
		}),
		googleFont({
			name: 'Space Mono',
			cssVariable: '--font-mono',
			weights: [400],
			fallbacks: ['monospace'],
		}),
	],
});

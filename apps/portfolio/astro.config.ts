import { defineSite, googleFont } from '@trindade/astro-config';

// The portfolio is served at the root of trindadeeesx.github.io (no slug).
export default defineSite({
	slug: '',
	fonts: [
		googleFont({
			name: 'Space Grotesk',
			cssVariable: '--font-grotesk',
			weights: [400, 500, 700],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
		googleFont({
			name: 'IBM Plex Mono',
			cssVariable: '--font-plex-mono',
			weights: [400, 600],
			fallbacks: ['ui-monospace', 'monospace'],
		}),
	],
});

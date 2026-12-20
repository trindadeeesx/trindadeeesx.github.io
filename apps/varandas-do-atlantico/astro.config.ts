import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'varandas-do-atlantico',
	// The 3D tower's chunk (Three.js + GSAP) is ~650 kB minified; it loads only near the floor plans.
	vite: { build: { chunkSizeWarningLimit: 700 } },
	fonts: [
		googleFont({
			name: 'Marcellus',
			cssVariable: '--font-marcellus',
			fallbacks: ['Georgia', 'serif'],
		}),
		googleFont({
			name: 'Karla',
			cssVariable: '--font-karla',
			weights: [400, 500, 700],
			fallbacks: ['system-ui', 'sans-serif'],
		}),
	],
});

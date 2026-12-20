import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'varandas-do-atlantico',
	// The 3D tower's chunk (Three.js and the scene) is ~590 kB minified; it loads only near the floor plans.
	vite: { build: { chunkSizeWarningLimit: 620 } },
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

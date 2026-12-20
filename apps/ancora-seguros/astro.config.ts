import { defineSite, googleFont } from '@trindade/astro-config';

// Only generic fallbacks: Astro then builds metric-matched fallback faces,
// which keeps the text from jumping when the web fonts arrive (CLS).
export default defineSite({
	slug: 'ancora-seguros',
	fonts: [
		googleFont({
			name: 'Fraunces',
			cssVariable: '--font-fraunces',
			weights: ['400 700'],
			variableAxis: { opsz: [[9, 144]] },
			fallbacks: ['serif'],
		}),
		googleFont({
			name: 'Inter Tight',
			cssVariable: '--font-inter-tight',
			weights: [400, 500, 600],
			fallbacks: ['sans-serif'],
		}),
	],
});

import { defineSite, googleFont } from '@trindade/astro-config';

export default defineSite({
	slug: 'cantina-mare-alta',
	fonts: [
		googleFont({
			name: 'Oswald',
			cssVariable: '--font-oswald',
			weights: [400, 500, 600],
			fallbacks: ['Arial Narrow', 'sans-serif'],
		}),
		googleFont({
			name: 'Lora',
			cssVariable: '--font-lora',
			weights: [400, 600],
			styles: ['normal', 'italic'],
			fallbacks: ['Georgia', 'serif'],
		}),
		googleFont({ name: 'Sacramento', cssVariable: '--font-sacramento', fallbacks: ['cursive'] }),
	],
});

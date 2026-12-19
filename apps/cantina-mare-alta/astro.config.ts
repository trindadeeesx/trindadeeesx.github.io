import { defineSite } from '@trindade/astro-config';
import { fontProviders } from 'astro/config';

export default defineSite({
	slug: 'cantina-mare-alta',
	// Google Fonts downloaded at build time and served from the site itself:
	// no render-blocking request to another domain.
	fonts: [
		{
			provider: fontProviders.google(),
			name: 'Oswald',
			cssVariable: '--font-oswald',
			weights: [400, 500, 600],
			fallbacks: ['Arial Narrow', 'sans-serif'],
			display: 'swap',
		},
		{
			provider: fontProviders.google(),
			name: 'Lora',
			cssVariable: '--font-lora',
			weights: [400, 600],
			styles: ['normal', 'italic'],
			fallbacks: ['Georgia', 'serif'],
			display: 'swap',
		},
		{
			provider: fontProviders.google(),
			name: 'Sacramento',
			cssVariable: '--font-sacramento',
			fallbacks: ['cursive'],
			display: 'swap',
		},
	],
});

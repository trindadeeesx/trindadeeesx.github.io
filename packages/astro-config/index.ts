import type { AstroUserConfig } from 'astro';

/** Every site is served from the same GitHub Pages account. */
export const SITE_ORIGIN = 'https://trindadeeesx.github.io';

export type SiteOptions = Omit<AstroUserConfig, 'site' | 'base'> & {
	/**
	 * Folder name of the app, which is also its path on GitHub Pages
	 * (`cantina-mare-alta` → trindadeeesx.github.io/cantina-mare-alta/).
	 * Leave empty for the portfolio, which lives at the root.
	 */
	slug: string;
};

/**
 * Static Astro config with the right `site` and `base` for one app.
 * CSS is inlined in the HTML (one request less); scripts always stay in
 * separate .js files, so pages never carry inline JavaScript.
 */
export function defineSite({ slug, build, vite, ...rest }: SiteOptions): AstroUserConfig {
	return {
		output: 'static',
		trailingSlash: 'ignore',
		...rest,
		site: SITE_ORIGIN,
		base: slug ? `/${slug}/` : '/',
		build: { format: 'directory', inlineStylesheets: 'always', ...build },
		vite: { ...vite, build: { assetsInlineLimit: 0, ...vite?.build } },
	};
}

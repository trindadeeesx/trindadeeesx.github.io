import { getImage } from 'astro:assets';
import banner from '../assets/images/banner.jpg';

/**
 * Hero background as webp, smaller than the original JPG, plus a narrower
 * copy for phones. Shared by the Hero (CSS background) and the page head
 * (preload), so the download starts before the CSS is parsed.
 */
export const heroImage = await getImage({ src: banner, format: 'webp', quality: 60 });
export const heroImageMobile = await getImage({
	src: banner,
	width: 1200,
	format: 'webp',
	quality: 60,
});

/** Same breakpoint as the Hero's mobile layout. */
export const HERO_MOBILE_QUERY = '(max-width: 560px)';

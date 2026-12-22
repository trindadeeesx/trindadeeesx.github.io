// The home page as one night on watch: the city lights turn on at load; the scroll moves the night.
import { CityLights } from './lights';

const stage = document.querySelector<HTMLElement>('[data-night]');
const canvas = stage?.querySelector<HTMLCanvasElement>('canvas');

if (stage && canvas) {
	const animated = matchMedia('(prefers-reduced-motion: no-preference)').matches;
	const lights = new CityLights(canvas, animated);
	let loading = false;
	const follow = async (): Promise<void> => {
		if (loading) return;
		loading = true;
		const { followScroll } = await import('./scroll');
		followScroll(stage, lights, animated);
	};
	// Already halfway down (a reload, or a link back): no first scroll to wait for.
	if (window.scrollY > 0) void follow();
	else window.addEventListener('scroll', () => void follow(), { once: true, passive: true });
}

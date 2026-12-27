/** Paintings and works open through a mask as they reach the screen. */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				entry.target.classList.remove('veiled');
				observer.unobserve(entry.target);
			}
		},
		{ rootMargin: '0px 0px -12% 0px' },
	);
	document.querySelectorAll('[data-reveal]').forEach((element) => {
		// Only what is still below the screen: nothing already on it blinks.
		if (element.getBoundingClientRect().top < innerHeight) return;
		element.classList.add('veiled');
		observer.observe(element);
	});
}

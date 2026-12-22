/** Shows one of the photos stacked in a PopImage. */
export function showPhoto(root: Element, index: number): void {
	for (const photo of root.querySelectorAll<HTMLElement>('[data-photo]')) {
		photo.dataset['on'] = String(photo.dataset['photo'] === String(index));
	}
}

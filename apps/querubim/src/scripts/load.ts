/** Texture loading that survives a flaky connection: a few tries, and never a rejection. */
import * as THREE from 'three';

const loader = new THREE.TextureLoader();

export async function loadTexture(url: string, tries = 3): Promise<THREE.Texture> {
	for (let attempt = 1; attempt <= tries; attempt++) {
		try {
			const texture = await loader.loadAsync(url);
			texture.colorSpace = THREE.SRGBColorSpace;
			return texture;
		} catch {
			console.warn(`Querubim: falhou ${url} (tentativa ${String(attempt)})`);
			await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
		}
	}
	console.error(`Querubim: desisti de ${url}`);
	// An empty, see-through stand-in: that one picture is missing, the rest still runs.
	const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
	blank.needsUpdate = true;
	return blank;
}

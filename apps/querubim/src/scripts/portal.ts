/**
 * The change of scenery: a ring of glitter opens from the middle. Ahead of it the old painting
 * turns into a line engraving; behind it the new one comes in as lines and fills with color.
 * One full-screen pass, so it stays cheap on phones.
 */
import * as THREE from 'three';

const vertex = /* glsl */ `
	varying vec2 vUv;
	void main() {
		vUv = uv;
		gl_Position = vec4(position.xy, 0.0, 1.0);
	}
`;

const fragment = /* glsl */ `
	uniform sampler2D tOld;
	uniform sampler2D tNew;
	uniform float progress;
	uniform float burst;
	uniform vec2 size;
	varying vec2 vUv;

	float hash(vec2 v) {
		return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453);
	}

	float noise(vec2 v) {
		vec2 i = floor(v);
		vec2 f = fract(v);
		f = f * f * (3.0 - 2.0 * f);
		return mix(
			mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
			mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x),
			f.y
		);
	}

	float tone(sampler2D map, vec2 uv) {
		return sqrt(dot(texture2D(map, uv).rgb, vec3(0.299, 0.587, 0.114)));
	}

	vec3 engraving(sampler2D map, vec2 uv) {
		#ifdef LITE
			// Two neighbors instead of four.
			vec2 near = 1.5 / size;
			float middle = tone(map, uv);
			float slope = abs(middle - tone(map, uv + vec2(near.x, 0.0)))
				+ abs(middle - tone(map, uv + vec2(0.0, near.y)));
			return vec3(0.008, 0.005, 0.02) + vec3(0.75, 0.72, 0.85) * clamp(slope * 6.0 - 0.08, 0.0, 1.0);
		#else
		vec2 step = 1.5 / size;
		float c = tone(map, uv);
		float lines = abs(c - tone(map, uv + vec2(step.x, 0.0))) + abs(c - tone(map, uv - vec2(step.x, 0.0)))
			+ abs(c - tone(map, uv + vec2(0.0, step.y))) + abs(c - tone(map, uv - vec2(0.0, step.y)));
		return vec3(0.008, 0.005, 0.02) + vec3(0.75, 0.72, 0.85) * clamp(lines * 3.0 - 0.08, 0.0, 1.0);
		#endif
	}

	void main() {
		vec2 q = (vUv - 0.5) * vec2(size.x / size.y, 1.0);
		float far = length(vec2(size.x / size.y, 1.0)) * 0.5;
		float radius = progress * (far + 0.75) - 0.2;
		float edge = length(q) + noise(q * 5.0) * 0.16 + noise(q * 19.0) * 0.05 - 0.105 - radius;

		vec3 before = texture2D(tOld, vUv).rgb;
		if (edge > 0.0 && edge < 0.5) {
			before = mix(before, engraving(tOld, vUv), 1.0 - smoothstep(0.0, 0.5, edge));
		}
		vec3 after = texture2D(tNew, vUv).rgb;
		if (edge <= 0.0 && edge > -0.4) {
			after = mix(after, engraving(tNew, vUv), smoothstep(-0.4, 0.0, edge));
		}
		vec3 color = mix(after, before, smoothstep(-0.006, 0.006, edge));

		// Glitter in two sizes, drifting outwards with the ring. 240 cells close the circle.
		float angle = atan(q.y, q.x) * 38.197;
		float grain = 0.0;
		for (int i = 0; i < GLITTER; i++) {
			float k = i == 0 ? 1.0 : 2.0;
			vec2 polar = vec2(angle * k, (length(q) - progress * (0.5 + 0.3 * float(i))) * 42.0 * k);
			vec2 cell = floor(polar);
			float seed = hash(cell + float(i) * 17.0);
			vec2 offset = fract(polar) - 0.5;
			grain += smoothstep(0.42 * seed, 0.0, length(offset)) * step(0.8, seed);
		}
		float ring = exp(-edge * edge * 160.0);
		float halo = exp(-edge * edge * 22.0);
		float show = smoothstep(0.0, 0.07, progress) * smoothstep(1.0, 0.82, progress);
		vec3 light = vec3(0.6, 1.0, 0.05) * ring * 0.14 + vec3(0.2, 0.03, 0.9) * halo * 0.3
			+ vec3(1.0, 0.96, 0.86) * grain * (ring * 1.5 + halo * 0.35);
		// The spark that opens it.
		float spark = exp(-length(q) * 16.0) * (1.0 - smoothstep(0.04, 0.2, progress)) * burst;
		gl_FragColor = vec4(color + (light + spark) * show, 1.0);
		#include <colorspace_fragment>
	}
`;

export function createPortal(lite: boolean) {
	const samples = lite ? 0 : 4;
	// Phones draw both scenes at three quarters: the engraving and glitter hide it.
	const scale = lite ? 0.75 : 1;
	const target = () => {
		const rt = new THREE.WebGLRenderTarget(1, 1, { samples });
		rt.texture.colorSpace = THREE.SRGBColorSpace;
		return rt;
	};
	const before = target();
	const after = target();
	const uniforms = {
		tOld: { value: before.texture },
		tNew: { value: after.texture },
		progress: { value: 0 },
		burst: { value: 1 },
		size: { value: new THREE.Vector2(1, 1) },
	};
	const scene = new THREE.Scene();
	const quad = new THREE.Mesh(
		new THREE.PlaneGeometry(2, 2),
		new THREE.ShaderMaterial({
			uniforms,
			vertexShader: vertex,
			fragmentShader: fragment,
			defines: lite ? { LITE: '', GLITTER: 1 } : { GLITTER: 2 },
		}),
	);
	quad.frustumCulled = false;
	scene.add(quad);
	const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
	// Rendered, not just cleared, so the smoothed buffer is resolved into the texture.
	const night = new THREE.Scene();
	night.background = new THREE.Color('#0c0a10');

	return {
		resize(width: number, height: number) {
			before.setSize(Math.round(width * scale), Math.round(height * scale));
			after.setSize(Math.round(width * scale), Math.round(height * scale));
			uniforms.size.value.set(width, height);
		},
		/** Draws the mix of two scenes. A missing old scene is the plain night color. */
		render(
			renderer: THREE.WebGLRenderer,
			view: THREE.Camera,
			from: THREE.Scene | null,
			to: THREE.Scene,
			progress: number,
		) {
			renderer.setRenderTarget(before);
			renderer.render(from ?? night, view);
			renderer.setRenderTarget(after);
			renderer.render(to, view);
			renderer.setRenderTarget(null);
			uniforms.progress.value = progress;
			uniforms.burst.value = from ? 1 : 0;
			renderer.render(scene, camera);
		},
	};
}

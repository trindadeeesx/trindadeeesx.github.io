/**
 * Materials for the 3D tower. The light is late afternoon: warm sun low over the sea, a pale sky,
 * and the chosen units glowing from inside. Patterns (window mullions, the wavy promenade, window
 * bands on the neighbours) are drawn in the shaders from world position, so the geometry stays
 * simple boxes.
 */
import {
	BackSide,
	Color,
	DoubleSide,
	MeshStandardMaterial,
	ShaderMaterial,
	UniformsLib,
	type MeshStandardMaterialParameters,
	type Vector3,
} from 'three';

export const PALETTE = {
	skyZenith: '#6aa6c2',
	skyHorizon: '#f6d5b2',
	// Between the warm haze and the blue: mixing those two straight goes grey.
	skyPale: '#cfe3e6',
	skyGround: '#c9b493',
	sun: '#ffd9ad',
	concrete: '#efe9df',
	glass: '#1d3d47',
	lobbyGlass: '#24434b',
	pool: '#47c2cf',
	railing: '#d2edf0',
	leaves: '#47703f',
	trunk: '#8a6f55',
	roofTiles: '#c48a6c',
	seaShallow: '#46bcc3',
	seaDeep: '#14657a',
	foam: '#f7f5ef',
	sand: '#e5d1b0',
} as const;

/** Where the beach meets the water, in metres from the building's centre towards the sea. */
export const SHORE = 92;

const HASH = /* glsl */ `
	float hash12(vec2 p) {
		vec3 p3 = fract(vec3(p.xyx) * 0.1031);
		p3 += dot(p3, p3.yzx + 33.33);
		return fract((p3.x + p3.y) * p3.z);
	}
`;

interface Patch {
	key: string;
	vertexHead?: string;
	vertexBody?: string;
	fragmentHead?: string;
	/** Runs after the emissive map: diffuseColor, roughnessFactor, metalnessFactor and
	 * totalEmissiveRadiance can all still be changed, and vWorld holds the world position. */
	fragment: string;
}

/** A standard material (so it keeps sun, shadows, fog and reflections) with extra shader code. */
function patched(parameters: MeshStandardMaterialParameters, patch: Patch) {
	const material = new MeshStandardMaterial(parameters);
	material.onBeforeCompile = (shader) => {
		shader.vertexShader = shader.vertexShader
			.replace(
				'#include <common>',
				`#include <common>\nvarying vec3 vWorld;\n${patch.vertexHead ?? ''}`,
			)
			.replace(
				'#include <project_vertex>',
				`#include <project_vertex>
				vec4 worldSpot = vec4(transformed, 1.0);
				#ifdef USE_INSTANCING
					worldSpot = instanceMatrix * worldSpot;
				#endif
				vWorld = (modelMatrix * worldSpot).xyz;
				${patch.vertexBody ?? ''}`,
			);
		shader.fragmentShader = shader.fragmentShader
			.replace(
				'#include <common>',
				`#include <common>\nvarying vec3 vWorld;\n${HASH}\n${patch.fragmentHead ?? ''}`,
			)
			.replace(
				'#include <emissivemap_fragment>',
				`#include <emissivemap_fragment>\n${patch.fragment}`,
			);
	};
	// Every patched material compiles its own program, even though onBeforeCompile reads the same.
	material.customProgramCacheKey = () => patch.key;
	return material;
}

/**
 * The tower's curtain wall: reflective dark glass with a mullion every 1.6 m. Each unit has a glow
 * value (instance attribute aGlow, 0 to 1); lit, its panes turn warm, each pane a little different,
 * like rooms with the lights on.
 */
export function glassMaterial(storey: number, base: number) {
	return patched(
		{ color: PALETTE.glass, metalness: 0.6, roughness: 0.12, envMapIntensity: 2.3 },
		{
			key: 'tower-glass',
			vertexHead: 'attribute float aGlow;\nvarying float vGlow;',
			vertexBody: 'vGlow = aGlow;',
			fragmentHead: 'varying float vGlow;',
			fragment: /* glsl */ `
				float run = (vWorld.x + vWorld.z) / 1.6;
				float across = fract(run);
				float storeyIndex = floor((vWorld.y - ${base.toFixed(2)}) / ${storey.toFixed(2)});
				float pane = hash12(vec2(floor(run), storeyIndex));
				float mullion = 1.0 - smoothstep(0.03, 0.06, across) * smoothstep(0.97, 0.94, across);
				diffuseColor.rgb *= (0.82 + 0.36 * pane) * (1.0 - 0.6 * vGlow);
				float light = vGlow * (0.55 + 0.45 * pane) * (1.0 - mullion);
				totalEmissiveRadiance += mix(vec3(1.0, 0.44, 0.14), vec3(1.0, 0.6, 0.28), pane) * light * 0.85;
				metalnessFactor = mix(metalnessFactor, 0.0, mullion);
				roughnessFactor = mix(roughnessFactor, 0.5, mullion);
				diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.85, 0.82), mullion);
				// The top of a unit (seen while the floor above is still on its way) is bare concrete.
				vec3 faceNormal = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
				float level = step(0.5, abs(faceNormal.y));
				diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.77, 0.72), level);
				metalnessFactor *= 1.0 - level;
				roughnessFactor = mix(roughnessFactor, 0.9, level);
				totalEmissiveRadiance *= 1.0 - level;
			`,
		},
	);
}

/** Neighbouring towers: plain white with dark window bands on the walls, none on the roof. */
export function facadeMaterial() {
	return patched(
		{ color: '#ebe6dc', roughness: 0.8 },
		{
			key: 'neighbour-facade',
			fragment: /* glsl */ `
				vec3 faceNormal = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
				float wall = 1.0 - step(0.5, abs(faceNormal.y));
				float level = fract(vWorld.y / 3.0);
				float band = smoothstep(0.38, 0.42, level) * (1.0 - smoothstep(0.88, 0.92, level));
				band *= wall * step(3.5, vWorld.y);
				diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.38, 0.41), band * 0.85);
				roughnessFactor = mix(roughnessFactor, 0.2, band);
			`,
		},
	);
}

/**
 * The ground, by distance from the building towards the sea: paved lots, the street with its
 * dashed line, the promenade with its wavy stone pattern, then sand, wet near the water.
 */
export function groundMaterial() {
	return patched(
		{ color: '#ffffff', roughness: 0.95 },
		{
			key: 'ground',
			fragment: /* glsl */ `
				float z = vWorld.z;
				float x = vWorld.x;
				vec3 lots = vec3(0.84, 0.81, 0.76);
				vec3 asphalt = vec3(0.36, 0.37, 0.38);
				vec3 sand = vec3(0.9, 0.82, 0.69);
				vec3 colour = lots;

				if (z > 23.0 && z < 31.0) {
					colour = asphalt;
					float dash = step(abs(z - 27.0), 0.12) * step(fract(x / 7.0), 0.5);
					colour = mix(colour, vec3(0.93, 0.83, 0.45), dash);
					float curb = step(abs(z - 23.15), 0.15) + step(abs(z - 30.85), 0.15);
					colour = mix(colour, vec3(0.92, 0.91, 0.88), curb);
				} else if (z >= 31.0 && z < 38.0) {
					// The promenade: stone waves, softened with distance so they never shimmer.
					float wave = (z + 1.1 * sin(x * 0.42)) / 2.2;
					float edge = fwidth(wave) * 1.5;
					float stripe = smoothstep(0.5 - edge, 0.5 + edge, fract(wave));
					float contrast = 1.0 - smoothstep(0.15, 0.45, edge);
					colour = mix(vec3(0.95, 0.93, 0.89), mix(vec3(0.95, 0.93, 0.89), vec3(0.27, 0.29, 0.31), contrast), stripe);
				} else if (z >= 38.0) {
					float ripple = 0.97 + 0.03 * sin(x * 0.31) * sin(z * 0.23);
					float wet = smoothstep(${(SHORE - 9).toFixed(1)}, ${SHORE.toFixed(1)}, z);
					colour = mix(sand * ripple, sand * 0.72, wet);
					roughnessFactor = mix(roughnessFactor, 0.35, wet);
				}
				diffuseColor.rgb = colour;
			`,
		},
	);
}

export function plainMaterial(
	colour: string,
	roughness = 0.8,
	extra: MeshStandardMaterialParameters = {},
) {
	return new MeshStandardMaterial({ color: colour, roughness, ...extra });
}

export function railingMaterial() {
	return new MeshStandardMaterial({
		color: PALETTE.railing,
		roughness: 0.05,
		metalness: 0.25,
		transparent: true,
		opacity: 0.45,
		depthWrite: false,
		side: DoubleSide,
		forceSinglePass: true,
	});
}

const SKY_VERTEX = /* glsl */ `
	varying vec3 vDirection;
	void main() {
		vDirection = position;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`;

/**
 * One haze for everything: the scene fog (lit materials), the sea and the sky all end in this colour,
 * mixed in after tone mapping like three.js fog, so the horizon has no seam.
 */
export const FOG = { near: 170, far: 880 };

/** The fog colour as the screen shows it (three.js mixes fog in after the output colour space). */
function hazeOnScreen() {
	return new Color(PALETTE.skyHorizon).convertLinearToSRGB();
}

/** Sky dome: horizon to zenith gradient, a warm halo and the sun disc. Also lights the glass reflections. */
export function skyMaterial(sunDirection: Vector3, withGround: boolean) {
	return new ShaderMaterial({
		side: BackSide,
		depthWrite: false,
		fog: false,
		// Shown as designed: tone mapping would grey the blue and part it from the haze.
		toneMapped: false,
		uniforms: {
			uZenith: { value: new Color(PALETTE.skyZenith) },
			uPale: { value: new Color(PALETTE.skyPale) },
			uHorizon: { value: new Color(PALETTE.skyHorizon) },
			uGround: { value: new Color(withGround ? PALETTE.skyGround : PALETTE.skyHorizon) },
			uSun: { value: new Color(PALETTE.sun) },
			uSunDirection: { value: sunDirection },
			uHaze: { value: hazeOnScreen() },
			uHazeAmount: { value: withGround ? 0 : 1 },
		},
		vertexShader: SKY_VERTEX,
		fragmentShader: /* glsl */ `
			uniform vec3 uZenith;
			uniform vec3 uPale;
			uniform vec3 uHorizon;
			uniform vec3 uGround;
			uniform vec3 uSun;
			uniform vec3 uSunDirection;
			uniform vec3 uHaze;
			uniform float uHazeAmount;
			varying vec3 vDirection;
			void main() {
				vec3 direction = normalize(vDirection);
				float height = direction.y;
				vec3 colour = height > 0.0
					? mix(
						mix(uHorizon, uPale, smoothstep(0.0, 0.2, height)),
						uZenith,
						smoothstep(0.12, 0.75, height)
					)
					: mix(uHorizon, uGround, smoothstep(0.0, 0.06, -height));
				float facing = max(dot(direction, uSunDirection), 0.0);
				colour += uSun * (pow(facing, 900.0) * 6.0 + pow(facing, 12.0) * 0.35);
				gl_FragColor = vec4(colour, 1.0);
				#include <tonemapping_fragment>
				#include <colorspace_fragment>
				// A band of haze over the horizon, the same colour the fog gives the far ground and sea.
				float haze = 1.0 - smoothstep(-0.01, 0.16, height);
				gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, haze * uHazeAmount);
			}
		`,
	});
}

/**
 * The sea: flat geometry, waves only in the normals (so it never pokes through the sand), sky
 * reflected at grazing angles, sun glitter, the swash and breaking lines near the shore, and haze
 * towards the horizon.
 */
export function seaMaterial(sunDirection: Vector3, time: { value: number }) {
	return new ShaderMaterial({
		fog: true,
		uniforms: {
			...UniformsLib.fog,
			uTime: time,
			uShore: { value: SHORE },
			uSunDirection: { value: sunDirection },
			uSun: { value: new Color(PALETTE.sun) },
			uShallow: { value: new Color(PALETTE.seaShallow) },
			uDeep: { value: new Color(PALETTE.seaDeep) },
			uFoam: { value: new Color(PALETTE.foam) },
			uSand: { value: new Color(PALETTE.sand) },
			uHorizon: { value: new Color(PALETTE.skyHorizon) },
			uZenith: { value: new Color(PALETTE.skyZenith) },
			uPale: { value: new Color(PALETTE.skyPale) },
		},
		vertexShader: /* glsl */ `
			#include <fog_pars_vertex>
			varying vec3 vWorld;
			void main() {
				vec4 world = modelMatrix * vec4(position, 1.0);
				vWorld = world.xyz;
				vec4 mvPosition = viewMatrix * world;
				gl_Position = projectionMatrix * mvPosition;
				#include <fog_vertex>
			}
		`,
		fragmentShader: /* glsl */ `
			uniform float uTime;
			uniform float uShore;
			uniform vec3 uSunDirection;
			uniform vec3 uSun;
			uniform vec3 uShallow;
			uniform vec3 uDeep;
			uniform vec3 uFoam;
			uniform vec3 uSand;
			uniform vec3 uHorizon;
			uniform vec3 uZenith;
			uniform vec3 uPale;
			varying vec3 vWorld;
			#include <fog_pars_fragment>

			float waves(vec2 p) {
				float t = uTime;
				float h = sin(dot(p, vec2(0.05, 0.42)) - t * 1.1) * 0.32;
				h += sin(dot(p, vec2(-0.3, 0.9)) * 1.3 - t * 1.6) * 0.16;
				h += sin(dot(p, vec2(0.85, 0.45)) * 2.2 - t * 2.3) * 0.07;
				h += sin(dot(p, vec2(-0.6, 0.75)) * 4.1 - t * 3.2) * 0.035;
				return h;
			}

			void main() {
				vec2 p = vWorld.xz;
				float e = 0.25;
				vec3 normal = normalize(vec3(
					waves(p - vec2(e, 0.0)) - waves(p + vec2(e, 0.0)),
					2.0 * e,
					waves(p - vec2(0.0, e)) - waves(p + vec2(0.0, e))
				));
				vec3 view = normalize(cameraPosition - vWorld);
				float far = length(vWorld.xz - cameraPosition.xz);
				// Far away the ripples average out: flatten the normal to keep the sea calm and alias-free.
				normal = normalize(mix(normal, vec3(0.0, 1.0, 0.0), smoothstep(70.0, 320.0, far)));

				float offshore = vWorld.z - uShore;
				vec3 water = mix(uShallow, uDeep, smoothstep(2.0, 70.0, offshore));
				water = mix(uSand * 0.85, water, smoothstep(0.0, 5.0, offshore));

				float fresnel = pow(1.0 - max(dot(normal, view), 0.0), 3.0);
				vec3 reflected = reflect(-view, normal);
				vec3 sky = mix(
					mix(uHorizon, uPale, clamp(reflected.y * 5.0, 0.0, 1.0)),
					uZenith,
					clamp(reflected.y * 1.6 - 0.2, 0.0, 1.0)
				);
				vec3 colour = mix(water, sky, clamp(fresnel * 0.9 + 0.22, 0.0, 1.0));

				float glitter = pow(max(dot(normal, normalize(uSunDirection + view)), 0.0), 260.0);
				colour += uSun * glitter * 2.0 * (1.0 - smoothstep(200.0, 500.0, far));

				float swash = 1.6 + 1.3 * sin(uTime * 0.55 + vWorld.x * 0.03);
				float foam = 1.0 - smoothstep(swash - 0.7, swash, offshore);
				float breaking = sin(offshore * 0.33 - uTime * 1.05 + sin(vWorld.x * 0.035) * 1.6);
				foam += smoothstep(0.9, 1.0, breaking) * (1.0 - smoothstep(6.0, 34.0, offshore)) * 0.75;
				colour = mix(colour, uFoam, clamp(foam, 0.0, 1.0) * 0.9);

				gl_FragColor = vec4(colour, 1.0);
				#include <tonemapping_fragment>
				#include <colorspace_fragment>
				#include <fog_fragment>
			}
		`,
	});
}

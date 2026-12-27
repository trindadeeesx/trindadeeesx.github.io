/**
 * Draws one painting, or one painting breaking into grains and settling as the next.
 * Sharp quad at rest; points only while a scene is turning.
 */
export type Turn = 'rise' | 'fall' | 'open' | 'sweep';

const turns: Record<Turn, number> = { rise: 0, fall: 1, open: 2, sweep: 3 };

const COLUMNS = 140;
const ROWS = 175;

const still = {
	vertex: `
attribute vec2 cell;
uniform float zoom;
varying vec2 uv;
void main() {
	uv = (cell - 0.5) / zoom + 0.5;
	gl_Position = vec4(cell.x * 2.0 - 1.0, 1.0 - cell.y * 2.0, 0.0, 1.0);
}`,
	fragment: `
precision mediump float;
uniform sampler2D before;
varying vec2 uv;
void main() { gl_FragColor = texture2D(before, uv); }`,
};

const grains = {
	vertex: `
attribute vec2 cell;
uniform float progress;
uniform float size;
uniform float turn;
uniform float zoom;
uniform sampler2D before;
uniform sampler2D after;
varying vec3 paint;
float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
	float n = noise(cell);
	vec2 centre = cell - 0.5;
	float order = 1.0 - cell.y;
	vec2 drift = vec2(0.0, -1.0);
	if (turn > 0.5) { order = cell.y; drift = vec2(0.0, 1.0); }
	if (turn > 1.5) { order = length(centre) * 1.4; drift = vec2(-centre.y, centre.x) * 3.0; }
	if (turn > 2.5) { order = cell.x; drift = vec2(1.0, -0.25); }
	float local = clamp(progress * 1.8 - order * 0.55 - n * 0.25, 0.0, 1.0);
	float away = sin(local * 3.14159265);
	float angle = noise(cell.yx) * 6.2831853;
	vec2 at = vec2(cell.x * 2.0 - 1.0, 1.0 - cell.y * 2.0);
	vec2 push = drift * (0.2 + 0.3 * n) + vec2(cos(angle), sin(angle)) * 0.16;
	at += vec2(push.x, -push.y) * away;
	gl_Position = vec4(at, 0.0, 1.0);
	gl_PointSize = size * (1.0 - away * 0.5);
	vec2 uv = centre / zoom + 0.5;
	paint = mix(texture2D(before, uv).rgb, texture2D(after, cell).rgb, smoothstep(0.35, 0.65, local));
}`,
	fragment: `
precision mediump float;
varying vec3 paint;
void main() { gl_FragColor = vec4(paint, 1.0); }`,
};

export const createPainter = (canvas: HTMLCanvasElement) => {
	const gl = canvas.getContext('webgl', { antialias: false });
	if (!gl || gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 2) return null;

	const build = (source: typeof still) => {
		const program = gl.createProgram();
		for (const [type, code] of [
			[gl.VERTEX_SHADER, source.vertex],
			[gl.FRAGMENT_SHADER, source.fragment],
		] as const) {
			const shader = gl.createShader(type);
			if (!shader) return null;
			gl.shaderSource(shader, code);
			gl.compileShader(shader);
			gl.attachShader(program, shader);
		}
		gl.bindAttribLocation(program, 0, 'cell');
		gl.linkProgram(program);
		return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
	};
	const quad = build(still);
	const cloud = build(grains);
	if (!quad || !cloud) return null;

	const corners = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, corners);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
	const cells = new Float32Array(COLUMNS * ROWS * 2);
	for (let index = 0; index < COLUMNS * ROWS; index += 1) {
		cells[index * 2] = ((index % COLUMNS) + 0.5) / COLUMNS;
		cells[index * 2 + 1] = (Math.floor(index / COLUMNS) + 0.5) / ROWS;
	}
	const points = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, points);
	gl.bufferData(gl.ARRAY_BUFFER, cells, gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);

	const texture = (unit: number) => {
		gl.activeTexture(gl.TEXTURE0 + unit);
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	};
	texture(0);
	texture(1);
	// Only the painting on screen and the next one ever sit in video memory.
	const held: (TexImageSource | undefined)[] = [];
	const hold = (unit: number, picture: TexImageSource) => {
		if (held[unit] === picture) return;
		held[unit] = picture;
		gl.activeTexture(gl.TEXTURE0 + unit);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
	};

	const use = (program: WebGLProgram, values: Record<string, number>) => {
		gl.useProgram(program);
		gl.uniform1i(gl.getUniformLocation(program, 'before'), 0);
		gl.uniform1i(gl.getUniformLocation(program, 'after'), 1);
		for (const [name, value] of Object.entries(values)) {
			gl.uniform1f(gl.getUniformLocation(program, name), value);
		}
	};

	return (
		before: TexImageSource,
		after: TexImageSource | null,
		progress: number,
		turn: Turn,
		zoom: number,
	) => {
		const width = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
		const height = Math.round(width * 1.25);
		if (canvas.width !== width || canvas.height !== height) {
			canvas.width = width;
			canvas.height = height;
		}
		gl.viewport(0, 0, width, height);
		gl.clear(gl.COLOR_BUFFER_BIT);
		hold(0, before);
		if (!after || progress <= 0) {
			use(quad, { zoom });
			gl.bindBuffer(gl.ARRAY_BUFFER, corners);
			gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
			gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
			return;
		}
		hold(1, after);
		use(cloud, {
			progress,
			zoom,
			turn: turns[turn],
			size: Math.ceil(width / COLUMNS) + 1,
		});
		gl.bindBuffer(gl.ARRAY_BUFFER, points);
		gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
		gl.drawArrays(gl.POINTS, 0, COLUMNS * ROWS);
	};
};

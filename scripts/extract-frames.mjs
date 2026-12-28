// Turns a short video into the 32 .webp frames of a looping scene of Querubim:
//   node scripts/extract-frames.mjs <video.mp4> <scene-name> [--key=#000000] [--no-fill]
//   → apps/querubim/public/legend/<scene-name>/frame-01.webp … frame-32.webp, and again in sm/
// With --key the frames are also cropped to what is left of the figure.
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRAMES = 32;
const MAX_WIDTH = 960;
/** The set in sm/, for phones. */
const SMALL_WIDTH = 440;
const QUALITY = 82;
const INSTALL = 'winget install --id Gyan.FFmpeg -e';

function fail(message) {
	console.error(message);
	process.exit(1);
}

function ffmpeg(args) {
	const run = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
		stdio: ['ignore', 'inherit', 'inherit'],
	});
	if (run.error?.code === 'ENOENT') {
		throw new Error(`ffmpeg não encontrado. Instale e abra um terminal novo:\n  ${INSTALL}`);
	}
	if (run.status !== 0) throw new Error('O ffmpeg falhou (veja a mensagem acima).');
}

/**
 * A black background can't be keyed by color: dark clothes are as black as it is. So only the black
 * reached from the border goes out: `fine` follows the outline, and `core` (gaps closed, then shrunk)
 * fills the holes the background would eat into black cloth. `fill` off (--no-fill) keeps the
 * outline only, for a figure with no pure black on it, so no black stays between hair and wings.
 */
function blackMatte(fill) {
	const repeat = (name, times) => Array(times).fill(name).join(',');
	const above = (level) => `lut=y='if(gt(val,${level}),255,0)'`;
	const outside = [
		'pad=iw+2:ih+2:1:1:black',
		'floodfill=x=0:y=0:s0=0:d0=128',
		'crop=iw-2:ih-2:1:1',
		"lut=y='if(eq(val,128),0,255)'",
	].join(',');
	if (!fill) {
		const mask = `[matte]format=gbrp,format=gray,gblur=sigma=0.7,${above(7)},${outside},erosion`;
		return [`split[color][matte];${mask},gblur=sigma=0.8[alpha];[color][alpha]alphamerge`];
	}
	return [
		[
			'split[color][matte]',
			'[matte]format=gbrp,format=gray,split[edge][body]',
			`[edge]gblur=sigma=0.7,${above(11)},${outside},erosion[fine]`,
			`[body]gblur=sigma=1.2,${above(5)},${repeat('dilation', 8)},${repeat('erosion', 8)},` +
				`${outside},${repeat('erosion', 9)}[core]`,
			'[fine][core]blend=all_mode=lighten,gblur=sigma=0.8[alpha]',
			'[color][alpha]alphamerge',
		].join(';'),
	];
}

/** The part of the frame the figure takes over the whole loop, so no memory goes on empty space. */
function bounds(files) {
	const box = { x1: Infinity, y1: Infinity, x2: 0, y2: 0 };
	for (const file of files) {
		const run = spawnSync(
			'ffmpeg',
			['-hide_banner', '-i', file, '-vf', 'alphaextract,bbox=min_val=40', '-f', 'null', '-'],
			{ encoding: 'utf8' },
		);
		const match = /x1:(\d+) x2:(\d+) y1:(\d+) y2:(\d+)/.exec(run.stderr);
		if (!match) continue;
		const [x1, x2, y1, y2] = match.slice(1).map(Number);
		Object.assign(box, {
			x1: Math.min(box.x1, x1),
			y1: Math.min(box.y1, y1),
			x2: Math.max(box.x2, x2 + 1),
			y2: Math.max(box.y2, y2 + 1),
		});
	}
	if (box.x2 === 0) throw new Error('O recorte apagou a figura inteira.');
	return `crop=${box.x2 - box.x1}:${box.y2 - box.y1}:${box.x1}:${box.y1}`;
}

/** The filters that cut the background out. despill only knows green and blue. */
function keyFilters(color) {
	const match = /^#?([0-9a-f]{6})$/i.exec(color);
	if (!match) fail(`Cor inválida em --key: ${color} (use #rrggbb).`);
	const hex = match[1];
	if (hex === '000000') return blackMatte(!args.includes('--no-fill'));
	const [r, g, b] = [0, 2, 4].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
	const filters = [`colorkey=0x${hex}:0.12:0.06`];
	if (g > r && g > b) filters.push('despill=type=green');
	if (b > r && b > g) filters.push('despill=type=blue');
	return filters;
}

const args = process.argv.slice(2);
const key = args.find((arg) => arg.startsWith('--key='))?.slice('--key='.length);
const [video, scene, ...extra] = args.filter((arg) => !arg.startsWith('--'));
const unknown = args.filter(
	(arg) => arg.startsWith('--') && !arg.startsWith('--key=') && arg !== '--no-fill',
);

if (!video || !scene || extra.length > 0 || unknown.length > 0) {
	fail(
		'Uso: node scripts/extract-frames.mjs <video.mp4> <nome-da-cena> [--key=#000000] [--no-fill]',
	);
}
// Keeps the output (and the clean-up) inside public/legend/.
if (!/^[a-z0-9-]+$/i.test(scene)) fail('O nome da cena aceita só letras, números e hífen.');
if (!(await stat(video).catch(() => null))?.isFile()) fail(`Vídeo não encontrado: ${video}`);

// The key runs at the video's own size, before the scale.
const filters = key === undefined ? [] : ['format=rgba', ...keyFilters(key)];

const out = fileURLToPath(new URL(`../apps/querubim/public/legend/${scene}/`, import.meta.url));
const work = await mkdtemp(join(tmpdir(), 'frames-'));

try {
	// Every frame first, so the 32 can be picked evenly whatever the length of the video.
	ffmpeg([
		'-i',
		video,
		'-an',
		'-vf',
		filters.join(','),
		'-fps_mode',
		'passthrough',
		join(work, '%06d.png'),
	]);
	const all = (await readdir(work)).sort();
	if (all.length === 0) throw new Error('Nenhum quadro saiu do vídeo.');
	if (all.length < FRAMES) {
		console.warn(`O vídeo só tem ${all.length} quadros: alguns vão se repetir.`);
	}

	// The end is left out, so the last frame flows back into the first.
	const picked = Array.from({ length: FRAMES }, (_, index) =>
		join(work, all[Math.floor((index * all.length) / FRAMES)]),
	);
	const crop = key === undefined ? [] : [bounds(picked)];

	const small = join(out, 'sm');
	await mkdir(small, { recursive: true });
	for (const folder of [out, small]) {
		for (const name of await readdir(folder)) {
			if (/^frame-\d+\.webp$/.test(name)) await rm(join(folder, name));
		}
	}

	for (const [index, source] of picked.entries()) {
		const name = `frame-${String(index + 1).padStart(2, '0')}.webp`;
		for (const [folder, width] of [
			[out, MAX_WIDTH],
			[small, SMALL_WIDTH],
		]) {
			const filter = [...crop, `scale=w='min(${width},iw)':h=-2`].join(',');
			ffmpeg([
				...['-i', source, '-vf', filter],
				...['-c:v', 'libwebp', '-quality', String(QUALITY), join(folder, name)],
			]);
		}
	}
	console.log(`${FRAMES} quadros em ${out}`);
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
} finally {
	await rm(work, { recursive: true, force: true });
}

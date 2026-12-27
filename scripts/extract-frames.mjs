// Turns a short video into the 32 .webp frames of a looping scene of Querubim:
//   node scripts/extract-frames.mjs <video.mp4> <scene-name> [--key=#000000]
//   → apps/querubim/public/legend/<scene-name>/frame-01.webp … frame-32.webp
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRAMES = 32;
const MAX_WIDTH = 960;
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

/** The filters that cut the background out. despill only knows green and blue. */
function keyFilters(color) {
	const match = /^#?([0-9a-f]{6})$/i.exec(color);
	if (!match) fail(`Cor inválida em --key: ${color} (use #rrggbb).`);
	const hex = match[1];
	const [r, g, b] = [0, 2, 4].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
	const filters = [`colorkey=0x${hex}:0.12:0.06`];
	if (g > r && g > b) filters.push('despill=type=green');
	if (b > r && b > g) filters.push('despill=type=blue');
	return filters;
}

const args = process.argv.slice(2);
const key = args.find((arg) => arg.startsWith('--key='))?.slice('--key='.length);
const [video, scene, ...extra] = args.filter((arg) => !arg.startsWith('--'));
const unknown = args.filter((arg) => arg.startsWith('--') && !arg.startsWith('--key='));

if (!video || !scene || extra.length > 0 || unknown.length > 0) {
	fail('Uso: node scripts/extract-frames.mjs <video.mp4> <nome-da-cena> [--key=#000000]');
}
// Keeps the output (and the clean-up) inside public/legend/.
if (!/^[a-z0-9-]+$/i.test(scene)) fail('O nome da cena aceita só letras, números e hífen.');
if (!(await stat(video).catch(() => null))?.isFile()) fail(`Vídeo não encontrado: ${video}`);

const filters = [`scale=w='min(${MAX_WIDTH},iw)':h=-2`];
if (key !== undefined) filters.push('format=rgba', ...keyFilters(key));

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

	await mkdir(out, { recursive: true });
	for (const name of await readdir(out)) {
		if (/^frame-\d+\.webp$/.test(name)) await rm(join(out, name));
	}

	for (let index = 0; index < FRAMES; index += 1) {
		// The end is left out, so the last frame flows back into the first.
		const source = all[Math.floor((index * all.length) / FRAMES)];
		const target = join(out, `frame-${String(index + 1).padStart(2, '0')}.webp`);
		ffmpeg(['-i', join(work, source), '-c:v', 'libwebp', '-quality', String(QUALITY), target]);
	}
	console.log(`${FRAMES} quadros em ${out}`);
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
} finally {
	await rm(work, { recursive: true, force: true });
}

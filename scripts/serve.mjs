// Serves _site/ the way GitHub Pages does, for checking the full build
// locally (screenshots, Lighthouse). Usage: pnpm serve [port]
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../_site/', import.meta.url));
const port = Number(process.argv[2] ?? 4400);
const types = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.json': 'application/json',
	'.svg': 'image/svg+xml',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.avif': 'image/avif',
	'.ico': 'image/x-icon',
	'.woff2': 'font/woff2',
	'.xml': 'application/xml',
	'.txt': 'text/plain; charset=utf-8',
};

const isFile = async (path) => (await stat(path).catch(() => null))?.isFile() ?? false;

createServer(async (req, res) => {
	const { pathname } = new URL(req.url ?? '/', 'http://localhost');
	const path = join(dir, normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, ''));

	if (!pathname.endsWith('/') && !extname(pathname) && (await isFile(join(path, 'index.html')))) {
		res.writeHead(301, { Location: `${pathname}/` }).end();
		return;
	}
	const file = (await isFile(path)) ? path : join(path, 'index.html');
	if (await isFile(file)) {
		res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
		createReadStream(file).pipe(res);
		return;
	}
	const notFound = join(dir, '404.html');
	res.writeHead(404, { 'Content-Type': types['.html'] });
	if (await isFile(notFound)) createReadStream(notFound).pipe(res);
	else res.end('404');
}).listen(port, () => console.log(`_site/ at http://localhost:${port}/`));

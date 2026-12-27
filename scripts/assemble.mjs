// Joins every app's build into one folder for GitHub Pages:
//   apps/portfolio/dist  → _site/
//   apps/<name>/dist     → _site/<name>/
import { cp, readdir, rm, stat, writeFile, readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const out = new URL('_site/', root);
const ROOT_APP = 'portfolio';
const ORIGIN = 'https://trindadeeesx.github.io';

const entries = await readdir(new URL('apps/', root), { withFileTypes: true });
const apps = entries.filter((e) => e.isDirectory() && !e.name.startsWith('.')).map((e) => e.name);

await rm(out, { recursive: true, force: true });

for (const name of apps) {
	const dist = new URL(`apps/${name}/dist/`, root);
	if (!(await stat(dist).catch(() => null))) {
		throw new Error(`apps/${name} has no dist/. Did its build run?`);
	}
	if (name === ROOT_APP) continue;
	await cp(dist, new URL(`${name}/`, out), { recursive: true });
}

if (apps.includes(ROOT_APP)) {
	const rootDist = new URL(`apps/${ROOT_APP}/dist/`, root);
	for (const entry of await readdir(rootDist)) {
		if (apps.includes(entry)) {
			throw new Error(`The portfolio has a "${entry}" folder, which would hide the ${entry} site.`);
		}
	}
	await cp(rootDist, out, { recursive: true });
}

// Every page (each folder with an index.html) goes into one sitemap for the whole host,
// and robots.txt points to it. The client sites live in their own repositories.
async function pagesIn(dir, path = '') {
	const found = [];
	for (const entry of await readdir(new URL(path, dir), { withFileTypes: true })) {
		if (entry.isDirectory()) found.push(...(await pagesIn(dir, `${path}${entry.name}/`)));
		else if (entry.name === 'index.html') found.push(path);
	}
	return found;
}

// Pages that ask to stay out of search results don't go in either.
const listed = [];
for (const path of await pagesIn(out)) {
	const html = await readFile(new URL(`${path}index.html`, out), 'utf8');
	if (!html.includes('<meta name="robots" content="noindex"')) listed.push(path);
}
const pages = listed.sort();
const urls = pages.map((path) => `\t<url><loc>${ORIGIN}/${path}</loc></url>`).join('\n');
await writeFile(
	new URL('sitemap.xml', out),
	`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);
await writeFile(
	new URL('robots.txt', out),
	`User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`,
);

console.log(
	`_site/ ready with ${apps.length} app(s): ${apps.join(', ') || 'none'}, ${pages.length} page(s) in the sitemap`,
);

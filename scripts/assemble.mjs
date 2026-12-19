// Joins every app's build into one folder for GitHub Pages:
//   apps/portfolio/dist  → _site/
//   apps/<name>/dist     → _site/<name>/
import { cp, readdir, rm, stat } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const out = new URL('_site/', root);
const ROOT_APP = 'portfolio';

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

console.log(`_site/ ready with ${apps.length} app(s): ${apps.join(', ') || 'none'}`);

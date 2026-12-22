// Turns one app of the monorepo into a repository that installs and builds on its own:
// the app at the root, the shared packages in vendor/ and a CI that only checks and builds.
// The monorepo stays the source and the one that publishes. The target's .git is kept.
// Usage: node scripts/export-site.mjs <app> [target folder, ../repos/<repo> by default]
import { execSync } from 'node:child_process';
import {
	cpSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { format, resolveConfig } from 'prettier';
import { apps, repoOf } from './lib/mirrors.mjs';
import { copyVendor, git, root } from './lib/vendor.mjs';

const [name, targetArg] = process.argv.slice(2);
if (!apps.includes(name)) {
	console.error('Uso: node scripts/export-site.mjs <pasta em apps/, menos portfolio> [destino]');
	process.exit(1);
}
const app = join(root, 'apps', name);
const target = resolve(targetArg ?? join(root, '../repos', repoOf(name)));

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
async function writeJson(path, data) {
	const options = await resolveConfig(join(root, 'package.json'), { editorconfig: true });
	writeFileSync(path, await format(JSON.stringify(data), { ...options, filepath: path }));
}

// Start clean, so a file deleted from the app also leaves the repo.
mkdirSync(target, { recursive: true });
for (const entry of readdirSync(target)) {
	if (entry !== '.git' && entry !== 'node_modules') {
		rmSync(join(target, entry), { recursive: true, force: true });
	}
}

// Same files git sees: no dist/, node_modules/ or .astro/.
const files = git('ls-files', '-z', '-co', '--exclude-standard', '--', `apps/${name}`);
for (const file of files.split('\0').filter(Boolean)) {
	const from = join(root, file);
	const to = join(target, file.slice(`apps/${name}/`.length));
	if (!existsSync(from)) continue;
	mkdirSync(dirname(to), { recursive: true });
	cpSync(from, to);
}

const shared = ['.editorconfig', '.gitattributes', '.nvmrc'];
const configs = ['eslint.config.js', 'prettier.config.js', 'stylelint.config.js'];
for (const file of [...shared, ...configs]) cpSync(join(root, file), join(target, file));
cpSync(join(root, 'scripts/site-repo'), target, { recursive: true });

const monorepo = readJson(join(root, 'package.json'));
const pkg = readJson(join(app, 'package.json'));
copyVendor(target, {
	skip: '@trindade/api-console' in pkg.dependencies ? [] : ['api-console'],
	update: 'Não edite aqui: a mudança entra no monorepo e chega neste repositório pela cópia.',
});

// The root's lint tools join the app's own dependencies. No commit hooks: commits come from the
// monorepo, which already checks them.
const hooks = ['@commitlint/cli', '@commitlint/config-conventional', 'husky'];
const tools = Object.entries(monorepo.devDependencies).filter(([tool]) => !hooks.includes(tool));
const devDependencies = [...Object.entries(pkg.devDependencies), ...tools];
await writeJson(join(target, 'package.json'), {
	name: repoOf(name),
	private: true,
	type: 'module',
	packageManager: monorepo.packageManager,
	engines: monorepo.engines,
	scripts: { ...pkg.scripts, lint: monorepo.scripts.lint, format: monorepo.scripts.format },
	dependencies: pkg.dependencies,
	devDependencies: Object.fromEntries(devDependencies.sort(([a], [b]) => (a < b ? -1 : 1))),
});

const tsconfig = readJson(join(app, 'tsconfig.json'));
await writeJson(join(target, 'tsconfig.json'), {
	...tsconfig,
	exclude: [...tsconfig.exclude, 'vendor'],
});

// Only the catalog versions this repo uses.
const vendored = readdirSync(join(target, 'vendor'), { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map((entry) => join('vendor', entry.name));
const used = new Set();
for (const folder of ['', ...vendored]) {
	const manifest = readJson(join(target, folder, 'package.json'));
	for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
		for (const [dependency, version] of Object.entries(manifest[field] ?? {})) {
			if (version === 'catalog:') used.add(dependency);
		}
	}
}
const catalog = readFileSync(join(root, 'pnpm-workspace.yaml'), 'utf8')
	.split(/^catalog:\r?\n/m)[1]
	.split(/\r?\n/)
	.filter((line) => used.has(line.match(/^ {2}'?([^':]+)'?:/)?.[1]));
writeFileSync(
	join(target, 'pnpm-workspace.yaml'),
	`packages:
  - vendor/*

# One place for dependency versions: every package.json uses "catalog:".
catalog:
${catalog.join('\n')}
`,
);

// Starting from the monorepo's lockfile keeps the same versions that were checked there.
cpSync(join(root, 'pnpm-lock.yaml'), join(target, 'pnpm-lock.yaml'));
execSync('pnpm install --lockfile-only', { cwd: target, stdio: 'inherit' });

console.log(`${name} pronto em ${target}`);

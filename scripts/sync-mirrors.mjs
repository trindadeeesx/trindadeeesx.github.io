// Brings the repository of each site up to date with the monorepo. The Deploy workflow runs it
// after publishing; by hand it uses the git login of the machine.
// Usage: node scripts/sync-mirrors.mjs [app ...]
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { apps, owner, repoOf } from './lib/mirrors.mjs';
import { git, root } from './lib/vendor.mjs';

const wanted = process.argv.slice(2);
const unknown = wanted.filter((app) => !apps.includes(app));
if (unknown.length) {
	console.error(`Não existe em apps/: ${unknown.join(', ')}`);
	process.exit(1);
}

const commit = git('rev-parse', '--short', 'HEAD');
const temp = mkdtempSync(join(tmpdir(), 'mirrors-'));
const failed = [];

function sync(app) {
	const repo = repoOf(app);
	const cwd = join(temp, repo);
	const url = `https://github.com/${owner}/${repo}.git`;
	const clone = spawnSync('git', ['clone', '-q', '--depth', '1', url, cwd], { encoding: 'utf8' });
	if (clone.status !== 0) {
		if (!/not found/i.test(clone.stderr)) throw new Error(clone.stderr);
		return 'sem repositório no GitHub, pulei';
	}

	const run = (command, ...args) => execFileSync(command, args, { cwd, stdio: 'pipe' });
	execFileSync(process.execPath, [join(root, 'scripts/export-site.mjs'), app, cwd]);
	run('git', 'add', '-A');
	if (spawnSync('git', ['diff', '--cached', '--quiet'], { cwd }).status === 0) return 'em dia';

	run('git', 'commit', '-q', '-m', `chore: sync with trindadeeesx.github.io@${commit}`);
	run('git', 'push', '-q', 'origin', 'HEAD');
	return 'atualizado';
}

// One repository with a problem doesn't hold back the others.
for (const app of wanted.length ? wanted : apps) {
	try {
		console.log(`${repoOf(app)}: ${sync(app)}`);
	} catch (error) {
		failed.push(app);
		console.error(`${repoOf(app)}: falhou\n${error.stderr ?? error.message}`);
	}
}
rmSync(temp, { recursive: true, force: true });
if (failed.length) process.exit(1);

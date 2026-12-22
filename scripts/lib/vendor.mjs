// Copies packages/ into the vendor/ folder of a repo that lives outside the monorepo.
import { execFileSync } from 'node:child_process';
import { cpSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

export const root = resolve(import.meta.dirname, '../..');

export const git = (...args) => execFileSync('git', args, { cwd: root }).toString().trim();

/**
 * Replaces `target`/vendor with a fresh copy of packages/, minus the folders in `skip`, and
 * notes the commit that last changed packages/. Returns that commit.
 */
export function copyVendor(target, { skip = [], update }) {
	const vendor = join(target, 'vendor');
	const commit = git('log', '-1', '--format=%h', '--', 'packages');

	rmSync(vendor, { recursive: true, force: true });
	cpSync(join(root, 'packages'), vendor, {
		recursive: true,
		filter: (path) => !['node_modules', '.astro', ...skip].includes(basename(path)),
	});
	writeFileSync(
		join(vendor, 'README.md'),
		`# vendor

Cópia dos pacotes compartilhados de \`trindadeeesx.github.io/packages\` (commit \`${commit}\`).

Este repositório é separado do monorepo, então as configs vêm copiadas em vez de instaladas.
${update}
`,
	);
	return commit;
}

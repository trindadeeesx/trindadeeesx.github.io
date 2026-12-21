// Copies packages/ into the vendor/ folder of a client repo that lives outside
// the monorepo (ph-barbearia, gui-fotografia), and notes which commit it came from.
// Usage: node scripts/sync-vendor.mjs ../ph-barbearia
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const target = process.argv[2];
if (!target || !existsSync(join(target, 'pnpm-workspace.yaml'))) {
	console.error('Uso: node scripts/sync-vendor.mjs <pasta do repositório do cliente>');
	process.exit(1);
}

const root = resolve(import.meta.dirname, '..');
const vendor = resolve(target, 'vendor');
const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root })
	.toString()
	.trim();

rmSync(vendor, { recursive: true, force: true });
cpSync(join(root, 'packages'), vendor, {
	recursive: true,
	// api-console only serves the back-end front-ends in this repo; client sites never use it.
	filter: (path) => !['node_modules', 'api-console'].includes(basename(path)),
});
writeFileSync(
	join(vendor, 'README.md'),
	`# vendor

Cópia dos pacotes compartilhados de \`trindadeeesx.github.io/packages\` (commit \`${commit}\`).

Este repositório é separado do monorepo, então as configs vêm copiadas em vez de instaladas.
Não edite aqui: mude no monorepo e rode lá \`pnpm sync-vendor <esta pasta>\`.
`,
);
console.log(
	`vendor/ atualizado a partir de ${commit}. Agora: pnpm install, pnpm lint, pnpm build.`,
);

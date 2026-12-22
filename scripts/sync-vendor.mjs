// Copies packages/ into the vendor/ folder of a client repo that lives outside
// the monorepo (ph-barbearia, gui-fotografia), and notes which commit it came from.
// Usage: node scripts/sync-vendor.mjs ../ph-barbearia
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { copyVendor } from './lib/vendor.mjs';

const target = process.argv[2];
if (!target || !existsSync(join(target, 'pnpm-workspace.yaml'))) {
	console.error('Uso: node scripts/sync-vendor.mjs <pasta do repositório do cliente>');
	process.exit(1);
}

const commit = copyVendor(resolve(target), {
	// api-console only serves the back-end front-ends in this repo; client sites never use it.
	skip: ['api-console'],
	update: 'Não edite aqui: mude no monorepo e rode lá `pnpm sync-vendor <esta pasta>`.',
});
console.log(
	`vendor/ atualizado a partir de ${commit}. Agora: pnpm install, pnpm lint, pnpm build.`,
);

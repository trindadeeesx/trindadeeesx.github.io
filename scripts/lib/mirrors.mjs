// Every site also lives in a repository of its own, a copy the monorepo keeps up to date.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './vendor.mjs';

export const owner = 'trindadeeesx';

// A copy is named after its folder in apps/, except the front-ends of the Java projects, which
// pair up with the repository of their API.
const renamed = {
	agenda: 'booking-web',
	carteira: 'digital-wallet-web',
	estoque: 'stocksentry-web',
	pedidos: 'order-pipeline-web',
};

export const apps = readdirSync(join(root, 'apps')).filter((name) => name !== 'portfolio');
export const repoOf = (app) => renamed[app] ?? app;

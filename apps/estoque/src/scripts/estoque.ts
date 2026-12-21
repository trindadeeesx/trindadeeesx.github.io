// Entry point of the page: one script, so every panel shares the same company and API client.
import '@trindade/ui/scripts/tabs';
import { $ } from '@trindade/api-console/dom';
import { startLog } from '@trindade/api-console/log';
import { startServerDialog } from '@trindade/api-console/server';
import { api } from '../lib/api/client';
import { setup } from '../lib/company';
import { connect } from '../lib/stream';
import { explain } from '../lib/words';
import { onStreamEvent } from './alerts';
import { loadProducts } from './catalog';
import { flash, showLive } from './live';
import { loadMoves } from './move';
import './products';
import './tenant';

const who = $('[data-company-who]');

startLog(api);

async function start(): Promise<void> {
	showLive(false);
	who.textContent = 'Cadastrando o Armazém Itinga pela API e entrando como gerente...';
	try {
		const company = await setup();
		who.textContent = `Você entrou como ${company.person}, gerente do ${company.name}.`;
		await loadProducts();
		void loadMoves();
		await connect(company.token, (name) => {
			flash(name);
			onStreamEvent(name);
		});
		showLive(true);
	} catch (error) {
		who.textContent = explain(error);
	}
}

startServerDialog(api, () => void start());
void start();

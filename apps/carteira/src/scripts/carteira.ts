// Entry point of the page: one script, so every panel shares the same accounts and API client.
import '@trindade/ui/scripts/tabs';
import { startLog } from '@trindade/api-console/log';
import { startServerDialog } from '@trindade/api-console/server';
import { api } from '../lib/api/client';
import { setup } from '../lib/wallet';
import { explain } from '../lib/words';
import { showSetupError } from './accounts';
import './transfer';
import './statement';
import './race';

startLog(api);

async function start(): Promise<void> {
	try {
		await setup();
	} catch (error) {
		showSetupError(explain(error));
	}
}

startServerDialog(api, () => void start());
void start();

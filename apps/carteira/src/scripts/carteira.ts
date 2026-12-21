// Entry point of the page: one script, so every part shares the same accounts and API client.
import { $ } from '@trindade/api-console/dom';
import { setup } from '../lib/wallet';
import { explain } from '../lib/words';
import './backstage';
import './header';
import './balance';
import './deposit';
import './transfer';
import './statement';
import './rush';

setup().catch((error: unknown) => {
	$('[data-hello]').textContent = explain(error);
});

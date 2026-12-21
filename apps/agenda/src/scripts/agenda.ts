// Entry point of the page: one script, so every view shares the same session and API client.
// Lia, a customer, books and sees her bookings; the reception tab switches to the salon's staff.
import '@trindade/ui/scripts/tabs';
import { $, whenShown } from '@trindade/api-console/dom';
import { signIn, type Who } from '../lib/session';
import { explain } from '../lib/words';
import './backstage';
import './book';
import './mine';
import './race';
import './reception';

function useAs(who: Who): void {
	signIn(who).catch((error: unknown) => {
		$('[data-book-result]').textContent = explain(error);
	});
}

whenShown('agendar', () => useAs('customer'));
whenShown('minhas', () => useAs('customer'));
whenShown('recepcao', () => useAs('staff'));

useAs('customer');

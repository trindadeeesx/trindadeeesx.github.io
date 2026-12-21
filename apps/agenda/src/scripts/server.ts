// The "Servidor" button: after a switch, signs in again against the chosen server.
import { startServerDialog } from '@trindade/api-console/server';
import { api } from '../lib/api/client';
import { localStaff, signIn, signOut } from '../lib/session';

startServerDialog(api, (form) => {
	const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
	localStaff.email = field('staffEmail').value;
	localStaff.password = field('staffPassword').value;
	signOut();
	void signIn('customer');
});

// The "Servidor" button: switches between the simulation and a booking-api on the visitor's machine.
import { currentServer, useServer } from '../lib/api/client';
import { localStaff, signIn, signOut } from '../lib/session';
import { $ } from './dom';

const dialog = $<HTMLDialogElement>('[data-server-dialog]');
const form = $<HTMLFormElement>('[data-server-form]');
const name = $('[data-server-name]');
const localFields = $<HTMLFieldSetElement>('[data-server-local]');

function field(fieldName: string): HTMLInputElement {
	return form.elements.namedItem(fieldName) as HTMLInputElement;
}

function showName(): void {
	const server = currentServer();
	name.textContent =
		server.kind === 'local' ? server.baseUrl.replace(/^https?:\/\//, '') : 'simulado';
}

function syncFields(): void {
	localFields.disabled = (form.elements.namedItem('kind') as RadioNodeList).value !== 'local';
}

$('[data-server-open]').addEventListener('click', () => {
	const server = currentServer();
	(form.elements.namedItem('kind') as RadioNodeList).value = server.kind;
	if (server.kind === 'local') field('baseUrl').value = server.baseUrl;
	syncFields();
	dialog.showModal();
});

form.addEventListener('change', syncFields);

dialog.addEventListener('close', () => {
	if (dialog.returnValue !== 'apply') return;
	const kind = (form.elements.namedItem('kind') as RadioNodeList).value;
	useServer(
		kind === 'local'
			? { kind: 'local', baseUrl: field('baseUrl').value || 'http://localhost:8080' }
			: { kind: 'simulated' },
	);
	localStaff.email = field('staffEmail').value;
	localStaff.password = field('staffPassword').value;
	showName();
	signOut();
	void signIn('customer');
});

showName();

// The "Servidor" button: switches between the simulation and the project running on the visitor's
// machine. `onApply` runs after a switch, with the dialog's form so the app can read its own fields.
import type { Client } from './client';
import { $ } from './dom';

export function startServerDialog(client: Client, onApply: (form: HTMLFormElement) => void): void {
	const dialog = $<HTMLDialogElement>('[data-server-dialog]');
	const form = $<HTMLFormElement>('[data-server-form]');
	const name = $('[data-server-name]');
	const localFields = $<HTMLFieldSetElement>('[data-server-local]');
	const urlFields = [...form.querySelectorAll<HTMLInputElement>('[data-service]')];
	const kind = form.elements.namedItem('kind') as RadioNodeList;

	function showName(): void {
		const server = client.currentServer();
		const first = server.kind === 'local' ? Object.values(server.urls)[0] : undefined;
		name.textContent = first ? first.replace(/^https?:\/\//, '') : 'simulado';
	}

	function syncFields(): void {
		localFields.disabled = kind.value !== 'local';
	}

	$('[data-server-open]').addEventListener('click', () => {
		const server = client.currentServer();
		kind.value = server.kind;
		if (server.kind === 'local')
			for (const input of urlFields) input.value = server.urls[input.dataset.service ?? ''] ?? '';
		syncFields();
		dialog.showModal();
	});

	form.addEventListener('change', syncFields);

	dialog.addEventListener('close', () => {
		if (dialog.returnValue !== 'apply') return;
		client.useServer(
			kind.value === 'local'
				? {
						kind: 'local',
						urls: Object.fromEntries(
							urlFields.map((input) => [
								input.dataset.service ?? '',
								input.value || input.defaultValue,
							]),
						),
					}
				: { kind: 'simulated' },
		);
		showName();
		onApply(form);
	});

	showName();
}

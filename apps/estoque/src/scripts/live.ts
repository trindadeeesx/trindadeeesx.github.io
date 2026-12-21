// The event stream's effect on the page: the "ao vivo" dot, and a count of alert events.
import { $ } from '@trindade/api-console/dom';

const live = $('[data-live]');
const liveText = $('[data-live-text]');
let alerts = 0;
let timer = 0;

export function alertsSince(): number {
	return alerts;
}

export function showLive(on: boolean): void {
	live.dataset.state = on ? 'on' : 'off';
	liveText.textContent = on ? 'Eventos ao vivo: conectado' : 'Eventos ao vivo: desligado';
}

export function flash(name: string): void {
	if (name === 'alert') alerts += 1;
	live.dataset.state = 'event';
	liveText.textContent = `Evento recebido: ${name}`;
	window.clearTimeout(timer);
	timer = window.setTimeout(() => {
		showLive(true);
	}, 2500);
}

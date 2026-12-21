// The balance card: who is in, the balance, the eye that hides it and the two actions.
import { $ } from '@trindade/api-console/dom';
import { current, onChange } from '../lib/wallet';
import { brl, firstName } from '../lib/words';

const card = $('[data-balance-card]');
const eye = $<HTMLButtonElement>('[data-eye]');

onChange(() => {
	const account = current();
	if (!account) return;
	const merchant = account.type === 'MERCHANT';
	$('[data-hello]', card).textContent = merchant
		? account.holderName
		: `Olá, ${firstName(account.holderName)}`;
	$('[data-balance]', card).textContent = brl(account.balance);
	$('[data-kind]', card).textContent = merchant ? 'Conta de lojista' : 'Conta pessoal';
	// A merchant account only receives, so it has nothing to transfer.
	$('[data-go-transfer]', card).hidden = merchant;
});

eye.addEventListener('click', () => {
	const hide = eye.getAttribute('aria-pressed') !== 'true';
	eye.setAttribute('aria-pressed', String(hide));
	card.toggleAttribute('data-hidden', hide);
	$('.sr-only', eye).textContent = hide ? 'Mostrar o saldo' : 'Esconder o saldo';
});

$('[data-go-transfer]').addEventListener('click', () => {
	const panel = $('#transferir');
	panel.scrollIntoView({
		behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
		block: 'start',
	});
	panel
		.querySelector<HTMLElement>('input:not([disabled]), button:not([hidden])')
		?.focus({ preventScroll: true });
});

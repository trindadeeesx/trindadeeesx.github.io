// "Quanto a sua família precisaria?": (monthly expenses × 12 × years) + debts.
// Only an estimate to start the conversation; the page says so next to the result.
import { brl } from '../lib/format';

const form = document.querySelector<HTMLFormElement>('[data-coverage-calculator]');

function numberFrom(name: string): number {
	const field = form?.elements.namedItem(name);
	if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement)) return 0;
	const value = Number(field.value);
	return Number.isFinite(value) && value > 0 ? value : 0;
}

function setText(selector: string, text: string): void {
	for (const element of document.querySelectorAll(selector)) element.textContent = text;
}

function update(): void {
	const years = numberFrom('years');
	const living = numberFrom('monthly') * 12 * years;
	const debts = numberFrom('debts');
	setText('[data-result-years]', `${String(years)} anos`);
	setText('[data-result-living]', brl(living));
	setText('[data-result-debts]', brl(debts));
	setText('[data-result-total]', brl(living + debts));
}

if (form) {
	form.addEventListener('input', update);
	form.addEventListener('submit', (event) => {
		event.preventDefault();
		update();
	});
	update();
}

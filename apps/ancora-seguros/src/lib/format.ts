/** "R$ 1.250.000": coverage values are shown without cents. */
export function brl(value: number): string {
	return value.toLocaleString('pt-BR', {
		style: 'currency',
		currency: 'BRL',
		maximumFractionDigits: 0,
	});
}

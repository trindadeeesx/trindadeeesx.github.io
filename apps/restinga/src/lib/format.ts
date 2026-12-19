/** "R$ 349": prices are whole reais, so no cents. */
export function brl(value: number): string {
	return value.toLocaleString('pt-BR', {
		style: 'currency',
		currency: 'BRL',
		minimumFractionDigits: 0,
	});
}

export const home = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const money = (value: number) =>
	`R$ ${Number.isInteger(value) ? String(value) : value.toFixed(2).replace('.', ',')}`;

export const url = (path = '') => `${import.meta.env.BASE_URL.replace(/\/?$/, '/')}${path}`;
export const money = (value: number) => `R$ ${value}`;
export const date = (iso: string) => iso.split('-').reverse().join('/');

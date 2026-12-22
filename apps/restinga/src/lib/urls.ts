/** Site-relative URLs that respect the /restinga/ base. */
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const homeUrl = base;
export const categoryUrl = (category: string) => `${base}${category}/`;
export const productUrl = (id: string) => `${base}produtos/${id}/`;
export const exchangeUrl = `${base}trocas-e-devolucoes/`;
export const privacyUrl = `${base}privacidade/`;
export const bagUrl = `${base}sacola/`;

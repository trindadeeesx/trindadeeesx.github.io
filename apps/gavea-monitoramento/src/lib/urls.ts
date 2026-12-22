/** Site-relative URLs that respect the /gavea-monitoramento/ base. */
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const homeUrl = base;
export const serviceUrl = (id: string): string => `${base}servicos/${id}/`;
export const howUrl = `${base}como-funciona/`;
export const quoteUrl = `${base}orcamento/`;
/** The quote form with a service already ticked (read by scripts/quote.ts). */
export const quoteForUrl = (id: string): string => `${quoteUrl}?servico=${id}`;
export const privacyUrl = `${base}privacidade/`;

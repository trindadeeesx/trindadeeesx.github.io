/** Site-relative URLs that respect the /gavea-monitoramento/ base. */
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const homeUrl = base;
export const serviceUrl = (id: string): string => `${base}servicos/${id}/`;
export const placeUrl = (id: string): string => `${base}para/${id}/`;
export const howUrl = `${base}como-funciona/`;
export const aboutUrl = `${base}a-gavea/`;
export const quoteUrl = `${base}orcamento/`;
/** The quote form with a service already ticked (read by scripts/quote.ts). */
export const quoteForUrl = (id: string): string => `${quoteUrl}?servico=${id}`;
/** The quote form with the kind of property already picked. */
export const quoteForPlaceUrl = (id: string): string => `${quoteUrl}?imovel=${id}`;
export const privacyUrl = `${base}privacidade/`;

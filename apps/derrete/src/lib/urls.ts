/** Site-relative URLs that respect the /derrete/ base. */
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const homeUrl = base;
export const flavorsUrl = `${base}#sabores`;
export const boxUrl = `${base}#caixa`;
export const stopsUrl = `${base}#onde-tem`;
export const privacyUrl = `${base}privacidade/`;

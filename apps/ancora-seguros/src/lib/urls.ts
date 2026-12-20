/** Site-relative URLs that respect the /ancora-seguros/ base. */
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const homeUrl = base;
export const productUrl = (id: string) => `${base}${id}/`;

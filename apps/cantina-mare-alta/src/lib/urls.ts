/** Site-relative URLs that respect the /cantina-mare-alta/ base. */
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const homeUrl = base;
export const bookingUrl = `${base}reservar/`;
export const privacyUrl = `${base}privacidade/`;

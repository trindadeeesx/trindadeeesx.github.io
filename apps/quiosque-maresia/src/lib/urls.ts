/** Site-relative URLs that respect the /quiosque-maresia/ base. */
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const homeUrl = base;
export const umbrellaUrl = `${base}guarda-sol/`;
export const privacyUrl = `${base}privacidade/`;

/** Site-relative URLs that respect the /grao-de-areia/ base. */
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const homeUrl = base;
export const coworkUrl = `${base}cowork/`;
export const privacyUrl = `${base}privacidade/`;

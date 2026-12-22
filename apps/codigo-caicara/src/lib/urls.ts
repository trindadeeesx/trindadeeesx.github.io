/** Site-relative URLs that respect the /codigo-caicara/ base. */
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const homeUrl = base;
export const enrolUrl = `${base}matricula/`;
export const privacyUrl = `${base}privacidade/`;

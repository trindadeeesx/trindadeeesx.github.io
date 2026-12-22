/** Site-relative URLs that respect the /lume-odontologia/ base. */
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const homeUrl = base;
export const treatmentUrl = (slug: string): string => `${base}tratamentos/${slug}/`;
export const bookingUrl = `${base}agendar/`;
export const privacyUrl = `${base}privacidade/`;

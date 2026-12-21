// Dates in the business time zone. The API runs in America/Sao_Paulo, which has had no daylight
// saving time since 2019, so a fixed offset of three hours is exact.

export const TIME_ZONE = 'America/Sao_Paulo';
const OFFSET_MS = 3 * 60 * 60 * 1000;
const MINUTE = 60_000;

/** `YYYY-MM-DD` of an instant, in São Paulo. */
export function localDate(instant: Date): string {
	return new Date(instant.getTime() - OFFSET_MS).toISOString().slice(0, 10);
}

/** The instant of a local date and `HH:MM` time in São Paulo. */
export function atLocal(date: string, time: string): Date {
	return new Date(`${date}T${time}:00-03:00`);
}

/** `HH:MM` of an instant, in São Paulo. */
export function localTime(instant: Date): string {
	return new Date(instant.getTime() - OFFSET_MS).toISOString().slice(11, 16);
}

/** Day of the week of a local date, as the API names it. */
export function dayOfWeek(date: string): string {
	const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
	return days[new Date(`${date}T12:00:00Z`).getUTCDay()] ?? 'SUNDAY';
}

export function addDays(date: string, days: number): string {
	const next = new Date(`${date}T12:00:00Z`);
	next.setUTCDate(next.getUTCDate() + days);
	return next.toISOString().slice(0, 10);
}

export function addMinutes(instant: Date, minutes: number): Date {
	return new Date(instant.getTime() + minutes * MINUTE);
}

const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'UTC' });
const dayMonth = new Intl.DateTimeFormat('pt-BR', {
	day: 'numeric',
	month: 'short',
	timeZone: 'UTC',
});
const longDay = new Intl.DateTimeFormat('pt-BR', {
	weekday: 'long',
	day: 'numeric',
	month: 'long',
	timeZone: 'UTC',
});

/** "seg." and "21 de dez." for a local date. */
export function dayLabel(date: string): { weekday: string; day: string } {
	const noon = new Date(`${date}T12:00:00Z`);
	return { weekday: weekday.format(noon), day: dayMonth.format(noon) };
}

/** "segunda-feira, 21 de dezembro". */
export function longDayLabel(date: string): string {
	return longDay.format(new Date(`${date}T12:00:00Z`));
}

const monthShort = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });

/** "ter.", 22 and "dez." for a local date, for the day picker. */
export function dayParts(date: string): { weekday: string; day: string; month: string } {
	const noon = new Date(`${date}T12:00:00Z`);
	return {
		weekday: weekday.format(noon),
		day: String(noon.getUTCDate()),
		month: monthShort.format(noon).replace('.', ''),
	};
}

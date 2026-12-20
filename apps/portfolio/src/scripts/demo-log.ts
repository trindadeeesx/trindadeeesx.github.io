/** Helpers shared by the interactive diagrams. */

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const wait = (ms: number) =>
	new Promise<void>((resolve) => setTimeout(resolve, reduceMotion ? 0 : ms));

/** Appends a line to a diagram's log and keeps the newest line in view. */
export function logLine(log: HTMLElement, text: string, kind?: 'ok' | 'err') {
	const item = document.createElement('li');
	item.textContent = text;
	if (kind) item.className = kind;
	log.append(item);
	log.scrollTop = log.scrollHeight;
}

/** Fills {name} placeholders. */
export function format(template: string, values: Record<string, string | number>) {
	return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
}

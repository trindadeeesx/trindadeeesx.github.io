// Who is using the agenda right now, and the catalogue every panel needs. Panels subscribe to
// changes and reload themselves when the visitor signs in as someone else or books something.
import { call } from './api/client';
import { DEMO_USERS } from './api/mock';
import type { ResourceResponse, ServiceResponse, TokenResponse } from './api/types';

export type Who = 'customer' | 'staff';

export interface Session {
	who: Who;
	name: string;
	token: string;
}

let session: Session | null = null;
// Each side signs in once; coming back to it reuses the same session.
const signedIn = new Map<Who, Session>();
interface Catalog {
	resources: ResourceResponse[];
	services: ServiceResponse[];
}

let catalog: Promise<Catalog> | null = null;
const listeners = new Set<() => void>();

export function onChange(listener: () => void): void {
	listeners.add(listener);
}

export function changed(): void {
	for (const listener of listeners) listener();
}

export function current(): Session | null {
	return session;
}

export async function signIn(who: Who): Promise<void> {
	if (session?.who === who) return;
	const known = signedIn.get(who);
	if (known) {
		session = known;
		changed();
		return;
	}
	const user = who === 'customer' ? DEMO_USERS.customer : DEMO_USERS.staff;
	const response = await call<TokenResponse>('POST', '/api/v1/auth/login', {
		body: { email: user.email, password: user.password },
	});
	session = { who, name: user.name, token: response.token };
	signedIn.set(who, session);
	changed();
}

export function loadCatalog(): Promise<Catalog> {
	// One request pair however many panels ask at once.
	catalog ??= Promise.all([
		call<ResourceResponse[]>('GET', '/api/v1/resources'),
		call<ServiceResponse[]>('GET', '/api/v1/services'),
	]).then(([resources, services]) => ({ resources, services }));
	catalog.catch(() => {
		catalog = null;
	});
	return catalog;
}

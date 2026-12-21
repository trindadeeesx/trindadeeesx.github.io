// Who is using the agenda right now, and the catalogue every panel needs. Panels subscribe to
// changes and reload themselves when the visitor signs in as someone else or books something.
import { call, currentServer } from './api/client';
import { DEMO_USERS } from './api/mock';
import type { ResourceResponse, ServiceResponse, TokenResponse } from './api/types';

export type Who = 'customer' | 'staff';

export interface Session {
	who: Who;
	name: string;
	token: string;
}

let session: Session | null = null;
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

/** Staff credentials for a local booking-api (created by its admin). */
export const localStaff = { email: '', password: '' };

export async function signIn(who: Who): Promise<void> {
	const local = currentServer().kind === 'local';
	let response: TokenResponse;
	let name: string;
	if (who === 'customer' && local) {
		// A local database has no demo customer, so each visit signs up a new one.
		name = 'Cliente da demonstração';
		const email = `cliente-${crypto.randomUUID().slice(0, 8)}@exemplo.com`;
		response = await call<TokenResponse>('POST', '/api/v1/auth/register', {
			body: { name, email, password: crypto.randomUUID() },
		});
	} else {
		const user =
			who === 'customer'
				? DEMO_USERS.customer
				: local
					? { ...localStaff, name: 'Equipe' }
					: DEMO_USERS.staff;
		name = user.name;
		response = await call<TokenResponse>('POST', '/api/v1/auth/login', {
			body: { email: user.email, password: user.password },
		});
	}
	session = { who, name, token: response.token };
	changed();
}

export function signOut(): void {
	session = null;
	catalog = null;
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

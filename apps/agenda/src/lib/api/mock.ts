// booking-api, simulated in the browser so the demo works on GitHub Pages without a server.
// Same paths, status codes, error codes and rules as the Java code (BookingService,
// SlotCalculator, Booking.moveTo). What the database does there is done here in memory:
// the exclusion constraint becomes one check-and-insert that nothing can interleave with.
import { addDays, addMinutes, atLocal, dayOfWeek, localDate, TIME_ZONE } from './time';
import {
	transitions,
	type ApiRequest,
	type ApiResponse,
	type BookingResponse,
	type BookingStatus,
	type Role,
	type ServiceResponse,
} from './types';

const SLOT_STEP = 15;
const MINIMUM_NOTICE = 60;
const CANCELLATION_NOTICE = 120;

interface Window {
	day: string;
	opensAt: string;
	closesAt: string;
}

interface User {
	id: string;
	name: string;
	email: string;
	password: string;
	role: Role;
}

interface Actor {
	id: string;
	role: Role;
}

class ApiError extends Error {
	constructor(
		readonly status: number,
		readonly code: string,
		message: string,
	) {
		super(message);
	}
}

const titles: Record<number, string> = {
	400: 'Bad Request',
	401: 'Unauthorized',
	403: 'Forbidden',
	404: 'Not Found',
	409: 'Conflict',
	422: 'Unprocessable Content',
};

/** The fictional salon the demo starts with. */
export const DEMO_USERS = {
	customer: { email: 'lia@exemplo.com', password: 'demo-cliente', name: 'Lia Moura' },
	staff: { email: 'equipe@estudiojundu.com', password: 'demo-equipe', name: 'Recepção' },
};

const resources = [
	{ id: '6f1c2a40-0000-4000-8000-000000000001', name: 'Marina' },
	{ id: '6f1c2a40-0000-4000-8000-000000000002', name: 'Caio' },
];

const services: ServiceResponse[] = [
	{ id: '9b7e1d20-0000-4000-8000-000000000001', name: 'Corte', durationMinutes: 30, price: 70 },
	{
		id: '9b7e1d20-0000-4000-8000-000000000002',
		name: 'Corte e barba',
		durationMinutes: 45,
		price: 95,
	},
	{ id: '9b7e1d20-0000-4000-8000-000000000003', name: 'Escova', durationMinutes: 40, price: 60 },
	{
		id: '9b7e1d20-0000-4000-8000-000000000004',
		name: 'Coloração',
		durationMinutes: 90,
		price: 180,
	},
];

const weekdays = ['TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const hours = new Map<string, Window[]>([
	[
		resources[0]?.id ?? '',
		weekdays.flatMap((day) => [
			{ day, opensAt: '09:00', closesAt: '12:00' },
			{ day, opensAt: '13:00', closesAt: '19:00' },
		]),
	],
	[
		resources[1]?.id ?? '',
		['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'].flatMap((day) => [
			{ day, opensAt: '10:00', closesAt: '13:00' },
			{ day, opensAt: '14:00', closesAt: '20:00' },
		]),
	],
]);
hours.get(resources[1]?.id ?? '')?.push({ day: 'SATURDAY', opensAt: '08:00', closesAt: '14:00' });

const users: User[] = [];
const bookings: BookingResponse[] = [];

function addUser(name: string, email: string, password: string, role: Role): User {
	const user = { id: crypto.randomUUID(), name, email, password, role };
	users.push(user);
	return user;
}

function holdsSlot(status: BookingStatus): boolean {
	return status === 'PENDING' || status === 'CONFIRMED';
}

/** A few bookings from other customers, so the agenda is not empty on the first visit. */
function seed(): void {
	const lia = addUser(
		DEMO_USERS.customer.name,
		DEMO_USERS.customer.email,
		DEMO_USERS.customer.password,
		'CUSTOMER',
	);
	addUser(DEMO_USERS.staff.name, DEMO_USERS.staff.email, DEMO_USERS.staff.password, 'STAFF');
	const others = ['Bruno Teles', 'Cecília Prado', 'Davi Nunes', 'Elisa Rocha'].map((name, index) =>
		addUser(name, `cliente${String(index + 1)}@exemplo.com`, 'demo', 'CUSTOMER'),
	);
	const now = new Date();
	const today = localDate(now);
	const plan: [number, string, number, number, string][] = [
		// day offset, time, resource, service, customer
		[0, '09:00', 0, 0, 'other0'],
		[0, '10:30', 1, 1, 'other1'],
		[0, '13:15', 0, 3, 'other2'],
		[0, '15:00', 1, 0, 'other3'],
		[0, '16:30', 0, 2, 'other0'],
		[1, '10:00', 0, 1, 'other1'],
		[1, '11:00', 1, 0, 'lia'],
		[1, '14:30', 1, 3, 'other2'],
		[2, '09:30', 0, 0, 'other3'],
	];
	for (const [offset, time, resourceIndex, serviceIndex, who] of plan) {
		const resource = resources[resourceIndex];
		const service = services[serviceIndex];
		const customer = who === 'lia' ? lia : others[Number(who.slice(5))];
		if (!resource || !service || !customer) continue;
		// Moved to the next day this professional works, so no booking sits on a closed day.
		let date = addDays(today, offset);
		for (let tries = 0; tries < 7 && !windowsOf(resource.id, date).length; tries++)
			date = addDays(date, 1);
		const startsAt = atLocal(date, time);
		const past = startsAt.getTime() < now.getTime();
		bookings.push({
			id: crypto.randomUUID(),
			customerId: customer.id,
			resourceId: resource.id,
			serviceId: service.id,
			startsAt: startsAt.toISOString(),
			endsAt: addMinutes(startsAt, service.durationMinutes).toISOString(),
			// Past ones were confirmed and are waiting for staff to close them; later ones vary.
			status: past || who === 'other1' ? 'CONFIRMED' : 'PENDING',
			note: null,
			createdAt: addDays(today, -2) + 'T12:00:00.000Z',
		});
	}
}
seed();

// Tokens only have to be told apart here; the real API signs a JWT.
function tokenFor(user: User): { token: string; expiresAt: string } {
	const payload = btoa(JSON.stringify({ sub: user.id, role: user.role, name: user.name }));
	return {
		token: `sim.${payload}.demo`,
		expiresAt: new Date(Date.now() + 8 * 3_600_000).toISOString(),
	};
}

function actorOf(token: string | undefined): Actor | null {
	const payload = token?.split('.')[1];
	if (!payload) return null;
	try {
		const claims = JSON.parse(atob(payload)) as { sub: string; role: Role };
		return users.some((u) => u.id === claims.sub) ? { id: claims.sub, role: claims.role } : null;
	} catch {
		return null;
	}
}

function requireActor(token: string | undefined): Actor {
	const actor = actorOf(token);
	if (!actor) throw new ApiError(401, 'UNAUTHENTICATED', 'Full authentication is required');
	return actor;
}

const isStaff = (actor: Actor): boolean => actor.role === 'STAFF' || actor.role === 'ADMIN';

function resource(id: string): { id: string; name: string } {
	const found = resources.find((r) => r.id === id);
	if (!found) throw new ApiError(404, 'RESOURCE_NOT_FOUND', `Resource ${id} not found`);
	return found;
}

function service(id: string): ServiceResponse {
	const found = services.find((s) => s.id === id);
	if (!found) throw new ApiError(404, 'SERVICE_NOT_FOUND', `Service ${id} not found`);
	return found;
}

function windowsOf(resourceId: string, date: string): Window[] {
	const day = dayOfWeek(date);
	return (hours.get(resourceId) ?? []).filter((w) => w.day === day);
}

function overlaps(startA: number, endA: number, startB: number, endB: number): boolean {
	return startA < endB && startB < endA;
}

/** SlotCalculator.freeStarts. */
function freeStarts(resourceId: string, duration: number, date: string): string[] {
	const notBefore = Date.now() + MINIMUM_NOTICE * 60_000;
	const busy = bookings
		.filter((b) => b.resourceId === resourceId && holdsSlot(b.status))
		.map((b) => [Date.parse(b.startsAt), Date.parse(b.endsAt)] as const);
	const free: string[] = [];
	for (const window of windowsOf(resourceId, date)) {
		const windowEnd = atLocal(date, window.closesAt).getTime();
		for (
			let start = atLocal(date, window.opensAt).getTime();
			start + duration * 60_000 <= windowEnd;
			start += SLOT_STEP * 60_000
		) {
			const end = start + duration * 60_000;
			if (start >= notBefore && busy.every(([s, e]) => !overlaps(start, end, s, e))) {
				free.push(new Date(start).toISOString());
			}
		}
	}
	return free;
}

/** SlotCalculator.fitsInWindows. */
function fitsInWindows(resourceId: string, start: Date, duration: number): boolean {
	const end = addMinutes(start, duration);
	const date = localDate(start);
	if (date !== localDate(end)) return false;
	return windowsOf(resourceId, date).some(
		(w) => start >= atLocal(date, w.opensAt) && end <= atLocal(date, w.closesAt),
	);
}

function page<T>(items: T[], query: URLSearchParams): object {
	const size = Number(query.get('size') ?? 20);
	const number = Number(query.get('page') ?? 0);
	return {
		content: items.slice(number * size, number * size + size),
		page: number,
		size,
		totalElements: items.length,
		totalPages: Math.ceil(items.length / size),
	};
}

function visible(actor: Actor, id: string): BookingResponse {
	const booking = bookings.find(
		(b) => b.id === id && (isStaff(actor) || b.customerId === actor.id),
	);
	if (!booking) throw new ApiError(404, 'BOOKING_NOT_FOUND', `Booking ${id} not found`);
	return booking;
}

const targets: Record<string, BookingStatus> = {
	confirm: 'CONFIRMED',
	cancel: 'CANCELLED',
	complete: 'COMPLETED',
	'no-show': 'NO_SHOW',
};

function transition(actor: Actor, id: string, target: BookingStatus): BookingResponse {
	const booking = visible(actor, id);
	const now = Date.now();
	if (!isStaff(actor)) {
		if (target !== 'CANCELLED')
			throw new ApiError(403, 'FORBIDDEN', 'Your role cannot perform this action');
		if (now > Date.parse(booking.startsAt) - CANCELLATION_NOTICE * 60_000) {
			throw new ApiError(
				422,
				'TOO_LATE_TO_CANCEL',
				'Bookings can be cancelled up to 2 hours before they start',
			);
		}
	}
	if (!transitions[booking.status].includes(target)) {
		throw new ApiError(
			422,
			'INVALID_TRANSITION',
			`A ${booking.status} booking cannot become ${target}`,
		);
	}
	if ((target === 'COMPLETED' || target === 'NO_SHOW') && now < Date.parse(booking.startsAt)) {
		throw new ApiError(422, 'TOO_EARLY', `A booking can only be ${target} after it starts`);
	}
	booking.status = target;
	return booking;
}

function text(value: unknown): string {
	return typeof value === 'string' ? value.trim() : '';
}

function register(body: Record<string, unknown>): ApiResponse {
	const name = text(body.name);
	const email = text(body.email).toLowerCase();
	const password = text(body.password);
	if (!name || !email.includes('@') || password.length < 8) {
		throw new ApiError(
			400,
			'VALIDATION_FAILED',
			'name, a valid email and a password of 8+ characters are required',
		);
	}
	if (users.some((u) => u.email === email)) {
		throw new ApiError(409, 'EMAIL_IN_USE', 'There is already an account with this e-mail');
	}
	return { status: 201, body: tokenFor(addUser(name, email, password, 'CUSTOMER')), headers: {} };
}

async function book(actor: Actor, body: Record<string, unknown>): Promise<ApiResponse> {
	resource(text(body.resourceId));
	const chosen = service(text(body.serviceId));
	const startsAt = new Date(text(body.startsAt));
	if (Number.isNaN(startsAt.getTime()))
		throw new ApiError(400, 'VALIDATION_FAILED', 'startsAt must be a date-time');
	if (startsAt.getTime() < Date.now() + MINIMUM_NOTICE * 60_000) {
		throw new ApiError(422, 'TOO_LATE_TO_BOOK', 'Bookings must be made at least 60 minutes ahead');
	}
	if (!fitsInWindows(text(body.resourceId), startsAt, chosen.durationMinutes)) {
		throw new ApiError(
			422,
			'OUTSIDE_WORKING_HOURS',
			'The requested time is outside the working hours',
		);
	}
	// The request travels to the database: concurrent bookings all get past the checks above.
	await pause(30, 160);
	const start = startsAt.getTime();
	const end = start + chosen.durationMinutes * 60_000;
	// The exclusion constraint: one check-and-insert with no await in between.
	const taken = bookings.some(
		(b) =>
			b.resourceId === body.resourceId &&
			holdsSlot(b.status) &&
			overlaps(start, end, Date.parse(b.startsAt), Date.parse(b.endsAt)),
	);
	if (taken)
		throw new ApiError(409, 'SLOT_TAKEN', 'This time slot was just booked by someone else');
	const booking: BookingResponse = {
		id: crypto.randomUUID(),
		customerId: actor.id,
		resourceId: text(body.resourceId),
		serviceId: chosen.id,
		startsAt: startsAt.toISOString(),
		endsAt: new Date(end).toISOString(),
		status: 'PENDING',
		note: text(body.note) || null,
		createdAt: new Date().toISOString(),
	};
	bookings.push(booking);
	return { status: 201, body: booking, headers: { Location: `/api/v1/bookings/${booking.id}` } };
}

function pause(min: number, max: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, min + Math.random() * (max - min)));
}

async function route(request: ApiRequest): Promise<ApiResponse> {
	const url = new URL(request.path, 'http://api');
	const parts = url.pathname.replace(/^\/api\/v1\//, '').split('/');
	const query = url.searchParams;
	const body = (request.body ?? {}) as Record<string, unknown>;
	const ok = (value: unknown): ApiResponse => ({ status: 200, body: value, headers: {} });
	const [head, id, action] = parts;

	if (request.method === 'POST' && head === 'auth' && id === 'register') return register(body);
	if (request.method === 'POST' && head === 'auth' && id === 'login') {
		const user = users.find(
			(u) => u.email === text(body.email).toLowerCase() && u.password === text(body.password),
		);
		if (!user) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid e-mail or password');
		return ok(tokenFor(user));
	}
	if (request.method === 'GET' && head === 'services' && !id) return ok(services);
	if (request.method === 'GET' && head === 'resources' && !id) return ok(resources);
	if (request.method === 'GET' && head === 'resources' && id && action === 'working-hours') {
		resource(id);
		return ok(hours.get(id) ?? []);
	}
	if (request.method === 'GET' && head === 'resources' && id && action === 'availability') {
		resource(id);
		const chosen = service(query.get('serviceId') ?? '');
		const date = query.get('date') ?? localDate(new Date());
		return ok({
			resourceId: id,
			serviceId: chosen.id,
			date,
			timeZone: TIME_ZONE,
			startTimes: freeStarts(id, chosen.durationMinutes, date),
		});
	}
	if (head === 'bookings') {
		const actor = requireActor(request.token);
		if (request.method === 'POST' && !id) return book(actor, body);
		if (request.method === 'GET' && id === 'mine') {
			const mine = bookings
				.filter((b) => b.customerId === actor.id)
				.sort((a, b) => b.startsAt.localeCompare(a.startsAt));
			return ok(page(mine, query));
		}
		if (request.method === 'GET' && !id) {
			if (!isStaff(actor))
				throw new ApiError(403, 'FORBIDDEN', 'Your role cannot perform this action');
			const date = query.get('date') ?? localDate(new Date());
			const resourceId = query.get('resourceId');
			const agenda = bookings
				.filter(
					(b) =>
						localDate(new Date(b.startsAt)) === date &&
						(!resourceId || b.resourceId === resourceId),
				)
				.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
			return ok(page(agenda, query));
		}
		if (request.method === 'GET' && id && !action) return ok(visible(actor, id));
		const target = action ? targets[action] : undefined;
		if (request.method === 'POST' && id && target) return ok(transition(actor, id, target));
	}
	throw new ApiError(404, 'NOT_FOUND', `No endpoint ${request.method} ${url.pathname}`);
}

/** Answers like the real server: JSON body, Problem Details on errors, and a little latency. */
export async function mockFetch(request: ApiRequest): Promise<ApiResponse> {
	await pause(40, 140);
	try {
		return await route(request);
	} catch (error) {
		if (!(error instanceof ApiError)) throw error;
		if (error.status === 401 && error.code === 'UNAUTHENTICATED') {
			return { status: 401, body: null, headers: { 'WWW-Authenticate': 'Bearer' } };
		}
		return {
			status: error.status,
			headers: { 'Content-Type': 'application/problem+json' },
			body: {
				type: 'about:blank',
				title: titles[error.status] ?? 'Error',
				status: error.status,
				detail: error.message,
				instance: request.path.split('?')[0],
				code: error.code,
			},
		};
	}
}

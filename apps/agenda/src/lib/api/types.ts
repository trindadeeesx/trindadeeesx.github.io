// The parts of the booking-api contract (its OpenAPI document) that this front-end uses.
// Field names and status values are exactly the API's.

export type Role = 'CUSTOMER' | 'STAFF' | 'ADMIN';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

export interface TokenResponse {
	token: string;
	expiresAt: string;
}

export interface ResourceResponse {
	id: string;
	name: string;
}

export interface ServiceResponse {
	id: string;
	name: string;
	durationMinutes: number;
	price: number;
}

export interface AvailabilityResponse {
	resourceId: string;
	serviceId: string;
	date: string;
	timeZone: string;
	startTimes: string[];
}

export interface BookingResponse {
	id: string;
	customerId: string;
	resourceId: string;
	serviceId: string;
	startsAt: string;
	endsAt: string;
	status: BookingStatus;
	note: string | null;
	createdAt: string;
}

export interface Page<T> {
	content: T[];
	page: number;
	size: number;
	totalElements: number;
	totalPages: number;
}

/** RFC 9457 Problem Details, with the API's stable `code`. */
export interface Problem {
	type?: string;
	title: string;
	status: number;
	detail: string;
	code: string;
	instance?: string;
}

export type Method = 'GET' | 'POST' | 'PUT';

export interface ApiRequest {
	method: Method;
	/** Path with the query string, e.g. `/api/v1/bookings?date=2026-12-21`. */
	path: string;
	token?: string | undefined;
	body?: unknown;
}

export interface ApiResponse {
	status: number;
	body: unknown;
	headers: Record<string, string>;
}

/** Which moves the API allows from each status (BookingStatus.canMoveTo in the Java code). */
export const transitions: Record<BookingStatus, BookingStatus[]> = {
	PENDING: ['CONFIRMED', 'CANCELLED'],
	CONFIRMED: ['COMPLETED', 'NO_SHOW', 'CANCELLED'],
	COMPLETED: [],
	CANCELLED: [],
	NO_SHOW: [],
};

export function isProblem(body: unknown): body is Problem {
	return typeof body === 'object' && body !== null && 'code' in body && 'status' in body;
}

// The agenda's API client: booking-api answers from the simulation in mock.ts, or from a
// booking-api on the visitor's machine. Every call is reported to the HTTP log.
import { createClient } from '@trindade/api-console/client';
import { mockFetch } from './mock';

export { ApiFailure } from '@trindade/api-console/client';

export const api = createClient({
	storageKey: 'agenda.server',
	services: { api: 'http://localhost:8080' },
	simulate: mockFetch,
});

export const { call, callTogether, currentServer } = api;

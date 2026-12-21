// The API client: a simulation of booking-api (mock.ts), in TypeScript, with the Java project's routes and
// rules. Nothing leaves the browser. Every call is reported to the page.
import { createClient } from '@trindade/api-console/client';
import { mockFetch } from './mock';

export { ApiFailure } from '@trindade/api-console/client';

export const api = createClient({ simulate: mockFetch });

export const { call, callTogether } = api;

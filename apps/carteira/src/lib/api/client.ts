// The wallet's API client: digital-wallet-api answers from the simulation in mock.ts, or from the
// real one on the visitor's machine. Every call is reported to the HTTP log.
import { createClient } from '@trindade/api-console/client';
import { simulate } from './mock';

export { ApiFailure } from '@trindade/api-console/client';

export const api = createClient({
	storageKey: 'carteira.server',
	services: { api: 'http://localhost:8080' },
	simulate,
});

export const { call, callTogether } = api;

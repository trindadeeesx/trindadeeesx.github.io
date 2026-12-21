// The two services of order-pipeline behind one client: order-service (orders, its dead letters)
// and payment-service (payments, its dead letters). Simulated in mock.ts or running locally.
import { createClient } from '@trindade/api-console/client';
import { simulate } from './mock';

export { ApiFailure } from '@trindade/api-console/client';

export const api = createClient({
	storageKey: 'pedidos.server',
	services: {
		'order-service': 'http://localhost:8080',
		'payment-service': 'http://localhost:8081',
	},
	simulate,
});

export const { call } = api;

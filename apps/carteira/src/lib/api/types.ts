// The parts of the digital-wallet-api contract (its OpenAPI document) that this front-end uses.
// Field names and enum values are exactly the API's.

export type AccountType = 'PERSONAL' | 'MERCHANT' | 'SYSTEM';

export interface AccountResponse {
	id: string;
	holderName: string;
	document: string;
	email: string;
	type: AccountType;
	balance: number;
	currency: string;
	createdAt: string;
}

export interface TransferResponse {
	id: string;
	kind: 'DEPOSIT' | 'TRANSFER';
	payerId: string;
	payeeId: string;
	amount: number;
	currency: string;
	createdAt: string;
}

export interface StatementEntryResponse {
	transferId: string;
	/** Negative for a debit, positive for a credit. */
	amount: number;
	balanceAfter: number;
	createdAt: string;
}

export interface Page<T> {
	content: T[];
	page: number;
	size: number;
	totalElements: number;
	totalPages: number;
}

/** The cash-in system account every deposit comes from (SystemAccounts.CASH_IN). */
export const CASH_IN = '00000000-0000-0000-0000-000000000001';

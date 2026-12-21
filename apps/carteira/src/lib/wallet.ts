// The accounts this page knows about. digital-wallet-api has no "list accounts" route, so the
// page opens its own demo accounts on load and remembers every id it creates.
import { api, call } from './api/client';
import type { AccountResponse, AccountType, TransferResponse } from './api/types';

const people: { holderName: string; email: string; type: AccountType; deposit: number }[] = [
	{ holderName: 'Ana Lopes', email: 'ana', type: 'PERSONAL', deposit: 500 },
	{ holderName: 'Bruno Teixeira', email: 'bruno', type: 'PERSONAL', deposit: 120 },
	{ holderName: 'Padaria Maré Cheia', email: 'padaria', type: 'MERCHANT', deposit: 0 },
];

const accounts = new Map<string, AccountResponse>();
/** What each transfer this page made was, to label the lines of a statement. */
export const labels = new Map<string, string>();
const listeners = new Set<() => void>();

export function onChange(listener: () => void): void {
	listeners.add(listener);
}

function changed(): void {
	for (const listener of listeners) listener();
}

export function known(): AccountResponse[] {
	return [...accounts.values()];
}

export function nameOf(id: string): string {
	return accounts.get(id)?.holderName ?? `conta ${id.slice(0, 8)}`;
}

export function remember(account: AccountResponse): void {
	accounts.set(account.id, account);
	changed();
}

/** Digits only, 11 for a CPF or 14 for a CNPJ. Random, so a local database never sees a repeat. */
export function randomDocument(type: AccountType): string {
	const length = type === 'MERCHANT' ? 14 : 11;
	return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
}

export async function open(
	holderName: string,
	document: string,
	email: string,
	type: AccountType,
): Promise<AccountResponse> {
	const account = await call<AccountResponse>('POST', '/api/v1/accounts', {
		body: { holderName, document, email, type },
	});
	remember(account);
	return account;
}

export async function refresh(...ids: string[]): Promise<void> {
	const wanted = ids.length ? ids : [...accounts.keys()];
	for (const id of wanted) remember(await call<AccountResponse>('GET', `/api/v1/accounts/${id}`));
}

export async function deposit(accountId: string, amount: number): Promise<TransferResponse> {
	const transfer = await call<TransferResponse>('POST', '/api/v1/deposits', {
		headers: { 'Idempotency-Key': crypto.randomUUID() },
		body: { accountId, amount },
	});
	labels.set(transfer.id, 'Depósito');
	await refresh(accountId);
	return transfer;
}

/** Opens the demo accounts and puts money in the personal ones. */
export async function setup(): Promise<void> {
	accounts.clear();
	// A local database keeps accounts between visits; a suffix keeps the e-mails unique there.
	const suffix = api.isSimulated() ? '' : `.${crypto.randomUUID().slice(0, 4)}`;
	for (const person of people) {
		const account = await open(
			person.holderName,
			randomDocument(person.type),
			`${person.email}${suffix}@exemplo.com`,
			person.type,
		);
		if (person.deposit) await deposit(account.id, person.deposit);
	}
}

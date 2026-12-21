// The bank's accounts, as this page knows them. digital-wallet-api has no "list accounts" route,
// so the page opens its own demo accounts on load and remembers every id it creates. One of them
// is the account in use; the header switches it, as the "trocar de conta" of a bank app.
import { call } from './api/client';
import type { AccountResponse, AccountType, TransferResponse } from './api/types';

const people: { holderName: string; email: string; type: AccountType; deposit: number }[] = [
	{ holderName: 'Ana Lopes', email: 'ana', type: 'PERSONAL', deposit: 500 },
	{ holderName: 'Bruno Teixeira', email: 'bruno', type: 'PERSONAL', deposit: 120 },
	{ holderName: 'Padaria Maré Cheia', email: 'padaria', type: 'MERCHANT', deposit: 0 },
];

const accounts = new Map<string, AccountResponse>();
/** Every transfer this page made, to name the lines of a statement. */
export const transfers = new Map<string, TransferResponse>();
const listeners = new Set<() => void>();
/** The demo accounts, in the header's order. Test accounts made by the rush stay out of it. */
export const demo: string[] = [];
let currentId = '';

export function onChange(listener: () => void): void {
	listeners.add(listener);
}

function changed(): void {
	for (const listener of listeners) listener();
}

export function account(id: string): AccountResponse | undefined {
	return accounts.get(id);
}

export function current(): AccountResponse | undefined {
	return accounts.get(currentId);
}

export function use(id: string): void {
	currentId = id;
	changed();
}

export function nameOf(id: string): string {
	return accounts.get(id)?.holderName ?? 'outra conta';
}

export function remember(account: AccountResponse): void {
	accounts.set(account.id, account);
	changed();
}

/** Digits only, 11 for a CPF or 14 for a CNPJ. Random, so no two accounts share one. */
export function randomDocument(type: AccountType): string {
	const length = type === 'MERCHANT' ? 14 : 11;
	return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
}

export async function open(
	holderName: string,
	email: string,
	type: AccountType,
): Promise<AccountResponse> {
	const made = await call<AccountResponse>('POST', '/api/v1/accounts', {
		body: { holderName, document: randomDocument(type), email, type },
	});
	remember(made);
	return made;
}

export async function refresh(...ids: string[]): Promise<void> {
	for (const id of ids) remember(await call<AccountResponse>('GET', `/api/v1/accounts/${id}`));
}

export async function deposit(accountId: string, amount: number): Promise<TransferResponse> {
	const transfer = await call<TransferResponse>('POST', '/api/v1/deposits', {
		headers: { 'Idempotency-Key': crypto.randomUUID() },
		body: { accountId, amount },
	});
	transfers.set(transfer.id, transfer);
	await refresh(accountId);
	return transfer;
}

/** Opens the demo accounts, puts money in the personal ones and starts as the first one. */
export async function setup(): Promise<void> {
	for (const person of people) {
		const made = await open(person.holderName, `${person.email}@exemplo.com`, person.type);
		demo.push(made.id);
		if (person.deposit) await deposit(made.id, person.deposit);
	}
	use(demo[0] ?? '');
}

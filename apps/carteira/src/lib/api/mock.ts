// digital-wallet-api simulated in the browser: same routes, status codes, error codes and rules as
// the Java code (AccountService, TransferService, Account.debit, ApiExceptionHandler).
// Money is kept in whole cents, like the BIGINT columns. Each transfer runs in one synchronous
// step after the network pause, which plays the part of the transaction holding both row locks.
import type { ApiRequest } from '@trindade/api-console/client';
import { json, parts, SimError, simulation } from '@trindade/api-console/sim';
import {
	CASH_IN,
	type AccountResponse,
	type AccountType,
	type StatementEntryResponse,
	type TransferResponse,
} from './types';

interface Account {
	id: string;
	holderName: string;
	document: string;
	email: string;
	type: AccountType;
	cents: number;
	createdAt: string;
}

interface Transfer {
	id: string;
	kind: 'DEPOSIT' | 'TRANSFER';
	payerId: string;
	payeeId: string;
	cents: number;
	createdAt: string;
	key: string;
	fingerprint: string;
}

interface Entry {
	seq: number;
	transferId: string;
	accountId: string;
	cents: number;
	balanceAfter: number;
	createdAt: string;
}

const MAX_KEY_LENGTH = 100;
const accounts = new Map<string, Account>([
	[
		CASH_IN,
		{
			id: CASH_IN,
			holderName: 'Cash-in',
			document: '00000000000',
			email: 'system@wallet.local',
			type: 'SYSTEM',
			cents: 0,
			createdAt: new Date().toISOString(),
		},
	],
]);
const transfers = new Map<string, Transfer>();
const byKey = new Map<string, Transfer>();
const ledger: Entry[] = [];
let seq = 0;

const money = (cents: number): number => cents / 100;

function accountResponse(a: Account): AccountResponse {
	return {
		id: a.id,
		holderName: a.holderName,
		document: a.document,
		email: a.email,
		type: a.type,
		balance: money(a.cents),
		currency: 'BRL',
		createdAt: a.createdAt,
	};
}

function transferResponse(t: Transfer): TransferResponse {
	return {
		id: t.id,
		kind: t.kind,
		payerId: t.payerId,
		payeeId: t.payeeId,
		amount: money(t.cents),
		currency: 'BRL',
		createdAt: t.createdAt,
	};
}

/** Spring's own 400 for a failed @Valid (no `code`, like the real server). */
function invalid(): never {
	throw new SimError(400, null, 'Invalid request content.');
}

function text(value: unknown, max: number): string {
	if (typeof value !== 'string' || !value.trim() || value.length > max) invalid();
	return value;
}

/** @NotNull @DecimalMin("0.01") @Digits(integer = 13, fraction = 2), then whole cents. */
function cents(value: unknown): number {
	if (typeof value !== 'number' || !Number.isFinite(value) || value < 0.01) invalid();
	const scaled = Math.round(value * 100);
	if (Math.abs(scaled - value * 100) > 1e-6 || scaled >= 1e15) invalid();
	return scaled;
}

function uuid(value: string | undefined): string {
	if (!value || !/^[0-9a-f-]{36}$/i.test(value)) throw new SimError(400, null, 'Failed to convert');
	return value;
}

function openAccount(body: Record<string, unknown>) {
	const holderName = text(body.holderName, 120);
	const document = text(body.document, 14);
	if (!/^(\d{11}|\d{14})$/.test(document)) invalid();
	const email = text(body.email, 160);
	if (!/^[^@\s]+@[^@\s]+$/.test(email)) invalid();
	if (body.type !== 'PERSONAL' && body.type !== 'MERCHANT') {
		if (body.type === 'SYSTEM')
			throw new SimError(
				422,
				'INVALID_ACCOUNT_TYPE',
				'System accounts cannot be opened through the API',
			);
		invalid();
	}
	const all = [...accounts.values()];
	if (all.some((a) => a.document === document))
		throw new SimError(409, 'DOCUMENT_IN_USE', 'There is already an account for this document');
	if (all.some((a) => a.email.toLowerCase() === email.toLowerCase()))
		throw new SimError(409, 'EMAIL_IN_USE', 'There is already an account for this e-mail');
	const account: Account = {
		id: crypto.randomUUID(),
		holderName,
		document,
		email,
		type: body.type,
		cents: 0,
		createdAt: new Date().toISOString(),
	};
	accounts.set(account.id, account);
	return json(201, accountResponse(account), { Location: `/api/v1/accounts/${account.id}` });
}

function getAccount(id: string): Account {
	const account = accounts.get(id);
	if (!account) throw new SimError(404, 'ACCOUNT_NOT_FOUND', `Account ${id} not found`);
	return account;
}

/** TransferService.apply: key, replay, same account, locks, merchant rule, debit and credit. */
function move(
	key: string | undefined,
	kind: Transfer['kind'],
	payerId: string,
	payeeId: string,
	amount: number,
) {
	if (key === undefined)
		throw new SimError(400, null, "Required header 'Idempotency-Key' is not present.");
	if (!key.trim() || key.length > MAX_KEY_LENGTH)
		throw new SimError(
			400,
			'INVALID_IDEMPOTENCY_KEY',
			`Idempotency-Key header must have between 1 and ${String(MAX_KEY_LENGTH)} characters`,
		);
	const fingerprint = `${kind}|${payerId}|${payeeId}|${String(amount)}`;
	const previous = byKey.get(key);
	if (previous) {
		if (previous.fingerprint !== fingerprint)
			throw new SimError(
				409,
				'IDEMPOTENCY_KEY_REUSED',
				'This Idempotency-Key was already used for a different request',
			);
		return json(200, transferResponse(previous), { 'Idempotent-Replayed': 'true' });
	}
	if (payerId === payeeId)
		throw new SimError(422, 'SAME_ACCOUNT', 'Payer and payee must be different accounts');
	const source = accounts.get(payerId);
	const target = accounts.get(payeeId);
	if (!source || (source.type === 'SYSTEM' && kind !== 'DEPOSIT'))
		throw new SimError(404, 'ACCOUNT_NOT_FOUND', `Account ${payerId} not found`);
	if (!target || target.type === 'SYSTEM')
		throw new SimError(404, 'ACCOUNT_NOT_FOUND', `Account ${payeeId} not found`);
	if (kind === 'TRANSFER' && source.type !== 'PERSONAL')
		throw new SimError(422, 'MERCHANT_CANNOT_SEND', 'Merchant accounts can only receive transfers');
	if (source.type !== 'SYSTEM' && source.cents < amount)
		throw new SimError(422, 'INSUFFICIENT_FUNDS', `Insufficient funds in account ${source.id}`);

	const now = new Date().toISOString();
	source.cents -= amount;
	target.cents += amount;
	const transfer: Transfer = {
		id: crypto.randomUUID(),
		kind,
		payerId,
		payeeId,
		cents: amount,
		createdAt: now,
		key,
		fingerprint,
	};
	transfers.set(transfer.id, transfer);
	byKey.set(key, transfer);
	ledger.push(
		{
			seq: ++seq,
			transferId: transfer.id,
			accountId: source.id,
			cents: -amount,
			balanceAfter: source.cents,
			createdAt: now,
		},
		{
			seq: ++seq,
			transferId: transfer.id,
			accountId: target.id,
			cents: amount,
			balanceAfter: target.cents,
			createdAt: now,
		},
	);
	return json(201, transferResponse(transfer), { Location: `/api/v1/transfers/${transfer.id}` });
}

function statement(id: string, query: URLSearchParams) {
	getAccount(id);
	const page = Math.max(Number(query.get('page') ?? 0), 0);
	const size = Math.min(Math.max(Number(query.get('size') ?? 20), 1), 100);
	const entries = ledger.filter((e) => e.accountId === id).sort((a, b) => b.seq - a.seq);
	const content: StatementEntryResponse[] = entries
		.slice(page * size, page * size + size)
		.map((e) => ({
			transferId: e.transferId,
			amount: money(e.cents),
			balanceAfter: money(e.balanceAfter),
			createdAt: e.createdAt,
		}));
	return json(200, {
		content,
		page,
		size,
		totalElements: entries.length,
		totalPages: Math.ceil(entries.length / size),
	});
}

function route(request: ApiRequest) {
	const { path, query } = parts(request);
	const body = (request.body ?? {}) as Record<string, unknown>;
	const key = request.headers?.['Idempotency-Key'];
	const [, , , resource, id, sub] = path.split('/');
	if (resource === 'accounts') {
		if (request.method === 'POST' && !id) return openAccount(body);
		if (request.method === 'GET' && id && !sub)
			return json(200, accountResponse(getAccount(uuid(id))));
		if (request.method === 'GET' && id && sub === 'statement') return statement(uuid(id), query);
	}
	if (resource === 'deposits' && request.method === 'POST')
		return move(key, 'DEPOSIT', CASH_IN, text(body.accountId, 36), cents(body.amount));
	if (resource === 'transfers') {
		if (request.method === 'POST' && !id)
			return move(
				key,
				'TRANSFER',
				text(body.payerId, 36),
				text(body.payeeId, 36),
				cents(body.amount),
			);
		if (request.method === 'GET' && id) {
			const transfer = transfers.get(uuid(id));
			if (!transfer) throw new SimError(404, 'TRANSFER_NOT_FOUND', `Transfer ${id} not found`);
			return json(200, transferResponse(transfer));
		}
	}
	throw new SimError(404, null, `No static resource ${path.slice(1)}.`);
}

export const simulate = simulation(route);

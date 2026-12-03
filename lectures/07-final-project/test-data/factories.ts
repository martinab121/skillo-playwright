// Test data builders. Every call returns NEW, unique data (randomUUID), so tests running
// in parallel - or the same test repeated with --repeat-each - never collide.
// Any field can be overridden: buildBook({ price: 49.99, stock: 0 }).
import { randomUUID } from 'node:crypto';
import type { BookInput, RegisterInput, ShippingDetails } from '../api/types';

/** A short unique id, e.g. "3f9a1c2e". */
export const uniqueId = (): string => randomUUID().slice(0, 8);

export function buildUser(overrides: Partial<RegisterInput> = {}): RegisterInput {
	const id = uniqueId();
	return {
		name: `Test Customer ${id}`,
		email: `customer.${id}@example.test`,
		password: `Secret-${id}-1`, // >= 8 characters and contains a number
		...overrides,
	};
}

export function buildBook(overrides: Partial<BookInput> = {}): BookInput {
	const id = uniqueId();
	return {
		title: `Test Book ${id}`,
		author: `Test Author ${id}`,
		genre: 'Fiction',
		price: 12.5,
		stock: 20,
		description: 'Created by the automated test suite.',
		...overrides,
	};
}

export function buildShipping(overrides: Partial<ShippingDetails> = {}): ShippingDetails {
	return {
		fullName: 'Maria Ivanova',
		address: '1 Vitosha Blvd',
		city: 'Sofia',
		postcode: '1000',
		...overrides,
	};
}

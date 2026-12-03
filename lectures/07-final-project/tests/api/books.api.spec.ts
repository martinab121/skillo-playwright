// API contract - books and administration (areas B, F and G).
import { expect, test } from '../../fixtures/test';
import type { Book } from '../../api/types';
import { GENRES } from '../../test-data/constants';
import { buildBook } from '../../test-data/factories';

test.describe('Books API', () => {
	test('G1 F1: an admin creates a book (201 + Location) and it can be fetched afterwards', async ({
		adminApi,
		api,
		books,
	}) => {
		const input = buildBook({ genre: 'Science', price: 21.35, stock: 7 });

		const response = await adminApi.books.create(input);

		expect(response.status()).toBe(201);
		const created = (await response.json()) as Book;
		books.track(created.id);
		expect(created).toEqual({ ...input, id: expect.any(Number), rating: 0, inStock: true });
		expect(response.headers()['location']).toBe(`/api/books/${created.id}`);

		const fetched = await api.books.get(created.id);
		expect(fetched.status()).toBe(200);
		expect(await fetched.json()).toEqual(created);
	});

	const forbidden = [
		{ caller: 'a guest (no token)', status: 401, error: 'Authentication required' },
		{ caller: 'a customer', status: 403, error: 'Admin role required' },
	] as const;

	for (const { caller, status, error } of forbidden) {
		test(`G2 F5: ${caller} cannot create, change or delete books (${status})`, async ({ api, customer, books }) => {
			const existing = await books.create({ stock: 5 });
			const client = caller === 'a customer' ? customer.api : api;

			const attempts = [
				await client.books.create(buildBook()),
				await client.books.update(existing.id, { stock: 0 }),
				await client.books.delete(existing.id),
			];

			for (const response of attempts) {
				expect(response.status()).toBe(status);
				expect(await response.json()).toEqual({ error });
			}
			expect(await books.get(existing.id)).toEqual(existing); // nothing changed
		});
	}

	test('G3 F2: an invalid book returns 400 listing every problem', async ({ adminApi }) => {
		const response = await adminApi.books.create({ title: ' ', genre: 'Poetry', price: -1, stock: 1.5 });

		expect(response.status()).toBe(400);
		expect(await response.json()).toEqual({
			error:
				`Title is required; Author is required; Genre must be one of: ${GENRES.join(', ')}; ` +
				'Price must be a positive number; Stock must be a whole number of 0 or more',
		});
	});

	test('G3: an unknown sort value returns 400', async ({ api }) => {
		const response = await api.books.list({ sort: 'cheapest' });

		expect(response.status()).toBe(400);
		expect(await response.json()).toEqual({ error: 'sort must be one of: title, price-asc, price-desc, rating' });
	});

	test('G4: an unknown book returns 404 for reading, changing and deleting', async ({ api, adminApi, books }) => {
		const book = await books.create();
		await adminApi.books.delete(book.id); // an id that surely does not exist any more

		const responses = [
			await api.books.get(book.id),
			await adminApi.books.update(book.id, { stock: 1 }),
			await adminApi.books.delete(book.id),
		];

		for (const response of responses) {
			expect(response.status()).toBe(404);
			expect(await response.json()).toEqual({ error: `Book ${book.id} not found` });
		}
	});

	test('B2 B3: filtering by genre and sorting by price returns only that genre in price order', async ({
		api,
		books,
	}) => {
		const author = buildBook().author;
		const [dear, cheap] = await books.createMany([
			{ author, genre: 'Technology', price: 30 },
			{ author, genre: 'Technology', price: 10 },
			{ author, genre: 'Fantasy', price: 20 },
		]);

		const response = await api.books.list({ search: author, genre: 'Technology', sort: 'price-asc' });

		expect(response.status()).toBe(200);
		const found = (await response.json()) as Book[];
		expect(found.map((book) => book.id)).toEqual([cheap.id, dear.id]);
	});
});

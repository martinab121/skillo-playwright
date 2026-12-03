// API contract - cart (area C).
import { expect, test } from '../../fixtures/test';
import type { Cart } from '../../api/types';
import { MAX_QUANTITY_PER_BOOK } from '../../test-data/constants';

test.describe('Cart API', () => {
	test('C1: adding the same book again increases its quantity in one line', async ({ customer, books }) => {
		const book = await books.create({ price: 4.25 });

		await customer.api.cart.add({ bookId: book.id, quantity: 1 });
		const response = await customer.api.cart.add({ bookId: book.id, quantity: 2 });

		expect(response.status()).toBe(201);
		expect((await response.json()) as Cart).toEqual({
			items: [{ bookId: book.id, title: book.title, price: 4.25, quantity: 3, lineTotal: 12.75 }],
			itemCount: 3,
			subtotal: 12.75,
			discountPercent: 0,
			discount: 0,
			shipping: 4.99,
			total: 17.74,
		});
	});

	test('C5: each customer has their own cart', async ({ customers, books }) => {
		const [alice, bob] = [await customers.create(), await customers.create()];
		const [aliceBook, bobBook] = await books.createMany([{}, {}]);

		await alice.addToCart(aliceBook.id, 2);
		await bob.addToCart(bobBook.id, 1);
		await bob.api.cart.remove(bobBook.id);

		const aliceCart = await alice.cart();
		expect(aliceCart.items.map((item) => [item.bookId, item.quantity])).toEqual([[aliceBook.id, 2]]);
		const bobCart = await bob.cart();
		expect(bobCart.items).toEqual([]);
		expect(bobCart.shipping).toBe(0); // an empty cart has no shipping
	});

	const quantityCases = [
		{ quantity: 0, status: 400, error: `Quantity must be a whole number from 1 to ${MAX_QUANTITY_PER_BOOK}` },
		{ quantity: 11, status: 400, error: `Quantity must be a whole number from 1 to ${MAX_QUANTITY_PER_BOOK}` },
		{ quantity: 1.5, status: 400, error: `Quantity must be a whole number from 1 to ${MAX_QUANTITY_PER_BOOK}` },
		{ quantity: 6, status: 409, error: 'Only 5 left in stock for "<title>"' },
	];

	for (const { quantity, status, error } of quantityCases) {
		test(`C4 G3: adding ${quantity} copies of a book with 5 in stock is rejected with ${status}`, async ({
			customer,
			books,
		}) => {
			const book = await books.create({ stock: 5 });

			const response = await customer.api.cart.add({ bookId: book.id, quantity });

			expect(response.status()).toBe(status);
			expect(await response.json()).toEqual({ error: error.replace('<title>', book.title) });
			expect((await customer.cart()).items).toEqual([]);
		});
	}

	test('C4: the per-book limit of 10 also applies when the same book is added again', async ({
		customer,
		books,
	}) => {
		const book = await books.create({ stock: 50 });
		await customer.addToCart(book.id, 8);

		const response = await customer.api.cart.add({ bookId: book.id, quantity: 3 });

		expect(response.status()).toBe(400);
		expect((await customer.cart()).itemCount).toBe(8);
	});
});

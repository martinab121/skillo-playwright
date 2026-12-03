// API contract - checkout and orders (areas D, E and G).
import { expect, test } from '../../fixtures/test';
import type { Order } from '../../api/types';
import { buildShipping } from '../../test-data/factories';

test.describe('Orders API', () => {
	test('G1 D6: placing an order returns 201 + Location, empties the cart and reduces stock', async ({
		customer,
		books,
	}) => {
		const book = await books.create({ price: 18, stock: 10 });
		await customer.addToCart(book.id, 3);
		const shipping = buildShipping();

		const response = await customer.api.orders.place({ shipping });

		expect(response.status()).toBe(201);
		const order = (await response.json()) as Order;
		expect(response.headers()['location']).toBe(`/api/orders/${order.id}`);
		expect(order).toMatchObject({
			status: 'placed',
			userId: customer.user.id,
			shippingAddress: shipping,
			promoCode: null,
			items: [{ bookId: book.id, title: book.title, price: 18, quantity: 3, lineTotal: 54 }],
			subtotal: 54,
			discount: 0,
			shipping: 0, // 54.00 is above the free-shipping threshold
			total: 54,
		});

		const fetched = await customer.api.orders.get(order.id);
		expect(fetched.status()).toBe(200);
		expect(await fetched.json()).toEqual(order);

		expect((await customer.cart()).items).toEqual([]);
		expect((await books.get(book.id)).stock).toBe(7);
	});

	test('D3: a promo code discount is rounded to the cent', async ({ customer, books }) => {
		const book = await books.create({ price: 9.99 });
		await customer.addToCart(book.id);

		const order = await customer.placeOrder({ promoCode: 'welcome10' });

		expect(order.promoCode).toBe('WELCOME10');
		expect(order.discountPercent).toBe(10);
		expect(order.discount).toBe(1); // 10% of 9.99 = 0.999 -> 1.00
		expect(order.shipping).toBe(4.99);
		expect(order.total).toBe(13.98); // 9.99 - 1.00 + 4.99
	});

	test('D5 G3: an order with an empty cart or invalid shipping details returns 400', async ({ customer, books }) => {
		const emptyCart = await customer.api.orders.place({ shipping: buildShipping() });
		expect(emptyCart.status()).toBe(400);
		expect(await emptyCart.json()).toEqual({ error: 'Your cart is empty' });

		const book = await books.create();
		await customer.addToCart(book.id);
		const badPostcode = await customer.api.orders.place({ shipping: buildShipping({ postcode: '12345' }) });
		expect(badPostcode.status()).toBe(400);
		expect(await badPostcode.json()).toEqual({ error: 'Postcode must be exactly 4 digits' });

		const unknownPromo = await customer.api.orders.place({ shipping: buildShipping(), promoCode: 'HALFPRICE' });
		expect(unknownPromo.status()).toBe(400);
		expect(await unknownPromo.json()).toEqual({ error: 'Promo code is not valid' });

		expect((await customer.cart()).itemCount).toBe(1); // nothing was ordered
	});

	test('E2 E3: a cancelled order returns its stock and cannot be cancelled again (409)', async ({
		customer,
		books,
	}) => {
		const book = await books.create({ stock: 4 });
		const order = await customer.buy([{ bookId: book.id, quantity: 4 }]);
		expect((await books.get(book.id)).inStock).toBe(false);

		const first = await customer.api.orders.cancel(order.id);
		expect(first.status()).toBe(200);
		expect(((await first.json()) as Order).status).toBe('cancelled');
		expect((await books.get(book.id)).stock).toBe(4);

		const second = await customer.api.orders.cancel(order.id);
		expect(second.status()).toBe(409);
		expect(await second.json()).toEqual({ error: `Order ${order.id} is already cancelled` });
		expect((await books.get(book.id)).stock).toBe(4); // not returned twice
	});

	test('E4 G4: a customer cannot see or cancel another customer\'s order (404)', async ({ customers, books }) => {
		const [owner, stranger] = [await customers.create(), await customers.create()];
		const book = await books.create();
		const order = await owner.buy([{ bookId: book.id }]);

		for (const response of [await stranger.api.orders.get(order.id), await stranger.api.orders.cancel(order.id)]) {
			expect(response.status()).toBe(404);
			expect(await response.json()).toEqual({ error: `Order ${order.id} not found` });
		}
		const strangerOrders = await stranger.api.orders.list();
		expect(await strangerOrders.json()).toEqual([]);
		expect((await owner.api.orders.get(order.id)).status()).toBe(200);
	});
});

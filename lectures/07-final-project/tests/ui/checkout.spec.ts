// Area D - Checkout and pricing. Money is checked exactly, as the customer sees it.
// Expected amounts are calculated by hand from the pricing rules (see the comments).
import { expect, test } from '../../fixtures/test';
import { buildShipping } from '../../test-data/factories';
import { shippingBoundaries } from '../../test-data/shipping-cases';

test.describe('Checkout and pricing', () => {
	test('D1 D6: a customer buys books end to end, sees the confirmation, the cart is emptied and stock goes down', async ({
		customer,
		customerApp,
		books,
	}) => {
		const [novel, comic] = await books.createMany([
			{ price: 15, stock: 10 },
			{ price: 7.5, stock: 10 },
		]);
		await customer.addToCart(novel.id, 2);
		await customer.addToCart(comic.id, 1);
		const shipping = buildShipping({ fullName: customer.user.name });

		await customerApp.checkout.open();
		await expect(customerApp.checkout.itemCount).toHaveText('3');
		await customerApp.checkout.placeOrder(shipping);

		await expect(customerApp.page).toHaveURL(/\/orders\/\d+\?placed=1$/);
		await expect(customerApp.order.message).toHaveText('Thank you! Your order has been placed.');
		await expect(customerApp.order.status).toHaveText('placed');
		await expect(customerApp.order.items).toHaveCount(2);
		await expect(customerApp.order.item(novel.title)).toContainText('€30.00'); // 2 × 15.00
		await expect(customerApp.order.item(comic.title)).toContainText('€7.50');
		await expect(customerApp.order.subtotal).toHaveText('€37.50');
		await expect(customerApp.order.shipping).toHaveText('€4.99');
		await expect(customerApp.order.total).toHaveText('€42.49');
		await expect(customerApp.order.shippingAddress).toContainText(shipping.fullName);
		await expect(customerApp.order.shippingAddress).toContainText(`${shipping.postcode} ${shipping.city}`);

		// D6: the cart is empty and the bought copies left the stock.
		await expect(customerApp.header.cartBadge).toHaveText('0');
		await customerApp.cart.open();
		await expect(customerApp.cart.emptyCartMessage).toBeVisible();
		expect((await books.get(novel.id)).stock).toBe(8);
		expect((await books.get(comic.id)).stock).toBe(9);
	});

	for (const { name, bookPrice, shipping, total, hint } of shippingBoundaries) {
		test(`D2: free-shipping boundary - ${name} (€${bookPrice.toFixed(2)})`, async ({
			customer,
			customerApp,
			books,
		}) => {
			const book = await books.create({ price: bookPrice });
			await customer.addToCart(book.id);

			await customerApp.cart.open();

			await expect(customerApp.cart.subtotal).toHaveText(`€${bookPrice.toFixed(2)}`);
			await expect(customerApp.cart.shipping).toHaveText(shipping);
			await expect(customerApp.cart.total).toHaveText(total);
			await expect(customerApp.cart.freeShippingHint).toHaveText(hint);
		});
	}

	test('D3: a valid promo code reduces the price and an invalid one is rejected with a message', async ({
		customer,
		customerApp,
		books,
	}) => {
		const book = await books.create({ price: 20 });
		await customer.addToCart(book.id, 2); // subtotal 40.00

		await customerApp.checkout.open();
		await customerApp.checkout.applyPromo('FREEBOOKS');

		await expect(customerApp.checkout.message).toHaveText('Promo code is not valid');
		await expect(customerApp.checkout.discount).toBeHidden();
		await expect(customerApp.checkout.total).toHaveText('€44.99'); // 40.00 + 4.99

		await customerApp.checkout.applyPromo('bookworm20'); // codes are case-insensitive

		await expect(customerApp.checkout.message).toHaveText('Promo code BOOKWORM20 applied: 20% off');
		await expect(customerApp.checkout.discount).toHaveText('-€8.00'); // 20% of 40.00
		await expect(customerApp.checkout.shipping).toHaveText('€4.99');
		await expect(customerApp.checkout.total).toHaveText('€36.99'); // 40.00 - 8.00 + 4.99

		await customerApp.checkout.placeOrder(buildShipping());

		await expect(customerApp.order.discount).toHaveText('-€8.00');
		await expect(customerApp.order.total).toHaveText('€36.99');
	});

	test('D4: a promo discount moves an order from free shipping back to paid shipping', async ({
		customer,
		customerApp,
		books,
	}) => {
		const book = await books.create({ price: 50 });
		await customer.addToCart(book.id);

		await customerApp.checkout.open();
		await expect(customerApp.checkout.shipping).toHaveText('FREE');
		await expect(customerApp.checkout.total).toHaveText('€50.00');

		await customerApp.checkout.applyPromo('WELCOME10');

		await expect(customerApp.checkout.discount).toHaveText('-€5.00'); // 10% of 50.00
		await expect(customerApp.checkout.shipping).toHaveText('€4.99'); // 45.00 is below 50.00
		await expect(customerApp.checkout.total).toHaveText('€49.99'); // 45.00 + 4.99
	});

	test('D5: checkout does not accept missing or invalid shipping details', async ({ customer, customerApp, books }) => {
		const book = await books.create();
		await customer.addToCart(book.id);

		await customerApp.checkout.open();
		await customerApp.checkout.placeOrderButton.click();

		await expect(customerApp.checkout.message).toHaveText(
			'Full name is required; Address is required; City is required; Postcode must be exactly 4 digits',
		);

		await customerApp.checkout.placeOrder(buildShipping({ postcode: '10A0' }));

		await expect(customerApp.checkout.message).toHaveText('Postcode must be exactly 4 digits');
		await expect(customerApp.page).toHaveURL(/\/checkout$/);
		await expect(customerApp.header.cartBadge).toHaveText('1'); // nothing was ordered
	});
});

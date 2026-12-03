// Area C - Cart. State that is not under test (books, cart contents) is seeded through
// the API; only the behaviour under test goes through the UI.
import { expect, test } from '../../fixtures/test';
import { uniqueId } from '../../test-data/factories';

test.describe('Cart', () => {
	test('C1: books added from the catalog land in the cart and the badge counts every copy', async ({
		customerApp,
		books,
	}) => {
		const author = `Cart Author ${uniqueId()}`;
		const [novel, atlas] = await books.createMany([{ author }, { author }]);

		await customerApp.catalog.open({ search: author });
		await expect(customerApp.header.cartBadge).toHaveText('0');

		await customerApp.catalog.addToCart(novel.title);
		await expect(customerApp.catalog.message).toHaveText(`"${novel.title}" was added to your cart`);
		await expect(customerApp.header.cartBadge).toHaveText('1');

		await customerApp.catalog.addToCart(novel.title); // same book again: quantity goes up
		await expect(customerApp.header.cartBadge).toHaveText('2');

		await customerApp.catalog.addToCart(atlas.title);
		await expect(customerApp.header.cartBadge).toHaveText('3');

		await customerApp.cart.open();
		await expect(customerApp.cart.rows).toHaveCount(2);
		await expect(customerApp.cart.quantityInput(novel.title)).toHaveValue('2');
		await expect(customerApp.cart.quantityInput(atlas.title)).toHaveValue('1');
	});

	test('C2: changing a quantity updates the line total, the subtotal and the total', async ({
		customer,
		customerApp,
		books,
	}) => {
		const book = await books.create({ price: 12.5 });
		await customer.addToCart(book.id, 1);

		await customerApp.cart.open();
		await expect(customerApp.cart.total).toHaveText('€17.49'); // 12.50 + 4.99 shipping

		await customerApp.cart.changeQuantity(book.title, 3);

		await expect(customerApp.cart.message).toHaveText('Cart updated');
		await expect(customerApp.cart.lineTotal(book.title)).toHaveText('€37.50');
		await expect(customerApp.cart.subtotal).toHaveText('€37.50');
		await expect(customerApp.cart.shipping).toHaveText('€4.99');
		await expect(customerApp.cart.total).toHaveText('€42.49');
		await expect(customerApp.header.cartBadge).toHaveText('3');
	});

	test('C3: removing books updates the cart and an empty cart says it is empty', async ({
		customer,
		customerApp,
		books,
	}) => {
		const [first, second] = await books.createMany([{ price: 10 }, { price: 5 }]);
		await customer.addToCart(first.id);
		await customer.addToCart(second.id);

		await customerApp.cart.open();
		await customerApp.cart.remove(first.title);

		await expect(customerApp.cart.message).toHaveText(`"${first.title}" was removed from your cart`);
		await expect(customerApp.cart.rows).toHaveCount(1);
		await expect(customerApp.cart.subtotal).toHaveText('€5.00');
		await expect(customerApp.header.cartBadge).toHaveText('1');

		await customerApp.cart.remove(second.title);

		await expect(customerApp.cart.emptyCartMessage).toHaveText('Your cart is empty. Browse the catalog');
		await expect(customerApp.header.cartBadge).toHaveText('0');
	});

	test('C4: a customer cannot put more copies in the cart than are in stock', async ({ customerApp, books }) => {
		const book = await books.create({ stock: 3 });

		await customerApp.book.open(book.id);
		await expect(customerApp.book.stock).toHaveText('3 in stock');

		await customerApp.book.addToCart(4);

		await expect(customerApp.book.message).toHaveText(`Only 3 left in stock for "${book.title}"`);
		await expect(customerApp.header.cartBadge).toHaveText('0');

		await customerApp.book.addToCart(3);

		await expect(customerApp.book.message).toHaveText(`3 × "${book.title}" added to your cart`);
		await expect(customerApp.header.cartBadge).toHaveText('3');
	});
});

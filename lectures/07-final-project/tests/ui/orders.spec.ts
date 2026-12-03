// Area E - Orders. The order is placed through the API (setup); the customer checks and
// cancels it through the UI.
import { expect, test } from '../../fixtures/test';

test.describe('Orders', () => {
	test('E1 E2: a placed order is listed in "My orders" and cancelling it puts the books back into stock', async ({
		customer,
		customerApp,
		books,
	}) => {
		const book = await books.create({ price: 12.5, stock: 5 });
		const order = await customer.buy([{ bookId: book.id, quantity: 2 }]);
		expect((await books.get(book.id)).stock).toBe(3);

		await customerApp.orders.open();

		await expect(customerApp.orders.status(order.id)).toHaveText('placed');
		await expect(customerApp.orders.row(order.id)).toContainText('€29.99'); // 2 × 12.50 + 4.99

		await customerApp.orders.openOrder(order.id);
		await expect(customerApp.order.heading).toHaveText(`Order #${order.id}`);
		await customerApp.order.cancel();

		await expect(customerApp.order.message).toHaveText(`Order #${order.id} was cancelled`);
		await expect(customerApp.order.status).toHaveText('cancelled');
		await expect(customerApp.order.cancelButton).toBeHidden(); // E3: it cannot be cancelled twice

		await customerApp.orders.open();
		await expect(customerApp.orders.status(order.id)).toHaveText('cancelled');
		expect((await books.get(book.id)).stock).toBe(5);
	});
});

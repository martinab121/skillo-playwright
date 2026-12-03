// Area F - Administration.
import { expect, test } from '../../fixtures/test';
import { buildBook } from '../../test-data/factories';

test.describe('Administration', () => {
	test('F1: an admin adds a new book and a customer can then find it and buy it', async ({
		adminApp,
		customerApp,
		books,
	}) => {
		const newBook = buildBook({ genre: 'Kids', price: 9.5, stock: 4 });
		books.trackByTitle(newBook.title); // created through the UI, deleted after the test

		await adminApp.admin.open();
		await adminApp.admin.addBook(newBook);

		await expect(adminApp.admin.message).toHaveText(`Book "${newBook.title}" was added`);
		await expect(adminApp.admin.row(newBook.title)).toContainText('€9.50');

		await customerApp.catalog.open({ search: newBook.title });
		await expect(customerApp.catalog.price(newBook.title)).toHaveText('€9.50');
		await customerApp.catalog.addToCart(newBook.title);

		await expect(customerApp.catalog.message).toHaveText(`"${newBook.title}" was added to your cart`);
		await expect(customerApp.header.cartBadge).toHaveText('1');
	});

	test('F2: adding a book with invalid data is rejected with clear messages', async ({ adminApp, books }) => {
		const invalid = buildBook({ price: 0 });
		books.trackByTitle(invalid.title); // in case the app wrongly accepts it

		await adminApp.admin.open();
		await adminApp.admin.addBook({});

		await expect(adminApp.admin.message).toHaveText(
			'Title is required; Author is required; ' +
				'Genre must be one of: Fiction, Fantasy, Science, History, Technology, Kids; ' +
				'Price must be a positive number; Stock must be a whole number of 0 or more',
		);

		await adminApp.admin.addBook(invalid);

		await expect(adminApp.admin.message).toHaveText('Price must be a positive number');
		await expect(adminApp.admin.row(invalid.title)).toHaveCount(0);
	});

	test('F3: when an admin sets the stock to 0 the catalog shows the book as out of stock', async ({
		adminApp,
		guestApp,
		books,
	}) => {
		const book = await books.create({ stock: 5 });

		await adminApp.admin.open();
		await adminApp.admin.setStock(book.title, 0);

		await expect(adminApp.admin.message).toHaveText(`Stock for "${book.title}" is now 0`);

		await guestApp.catalog.open({ search: book.title });
		await expect(guestApp.catalog.outOfStockBadge(book.title)).toBeVisible();
		await expect(guestApp.catalog.addToCartButton(book.title)).toBeDisabled();
	});

	test('F4: a book deleted by an admin disappears from the catalog', async ({ adminApp, guestApp, books }) => {
		const book = await books.create();

		await adminApp.admin.open();
		await adminApp.admin.deleteBook(book.title);

		await expect(adminApp.admin.message).toHaveText(`Book "${book.title}" was deleted`);
		await expect(adminApp.admin.row(book.title)).toHaveCount(0);

		await guestApp.catalog.open({ search: book.title });
		await expect(guestApp.catalog.noResults).toBeVisible();
	});

	test('F5: a customer cannot open the book management page', async ({ customerApp }) => {
		await customerApp.admin.open();

		await expect(customerApp.admin.accessDenied).toHaveText(
			'Access denied. Only administrators can manage books.',
		);
		await expect(customerApp.admin.addBookButton).toBeHidden();
		await expect(customerApp.header.adminLink).toBeHidden();
	});
});

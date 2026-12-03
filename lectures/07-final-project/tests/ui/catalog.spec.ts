// Area B - Finding books. Every test creates its own books with a unique marker and
// searches for it, so books created or deleted by parallel tests never change the result.
import { expect, test } from '../../fixtures/test';
import { uniqueId } from '../../test-data/factories';

test.describe('Finding books', () => {
	test('B1: searching by part of a title or an author shows only the matching books', async ({ guestApp, books }) => {
		const marker = uniqueId();
		const byTitle = await books.create({ title: `The ${marker} Chronicles` });
		const byAuthor = await books.create({ author: `Writer ${marker}-X` });

		await guestApp.catalog.open();
		await guestApp.catalog.search(`${marker.toUpperCase()} chron`);

		await expect(guestApp.catalog.bookTitles).toHaveText([byTitle.title]);
		await expect(guestApp.catalog.resultsCount).toHaveText('1 book found');

		await guestApp.catalog.search(`${marker}-x`);

		await expect(guestApp.catalog.bookTitles).toHaveText([byAuthor.title]);
	});

	test('B2 B5: a link with search, genre and sort in the URL opens the catalog with those filters applied', async ({
		guestApp,
		books,
	}) => {
		const author = `Link Author ${uniqueId()}`;
		const [cheapKids, expensiveKids] = await books.createMany([
			{ author, genre: 'Kids', price: 8 },
			{ author, genre: 'Kids', price: 15 },
			{ author, genre: 'History', price: 11 },
		]);

		await guestApp.catalog.open({ search: author, genre: 'Kids', sort: 'price-desc' });

		await expect(guestApp.catalog.searchInput).toHaveValue(author);
		await expect(guestApp.catalog.genreSelect).toHaveValue('Kids');
		await expect(guestApp.catalog.sortSelect).toHaveValue('price-desc');
		await expect(guestApp.catalog.bookTitles).toHaveText([expensiveKids.title, cheapKids.title]);
		await expect(guestApp.catalog.resultsCount).toHaveText('2 books found');
	});

	test('B3: sorting by price orders the results from low to high and from high to low', async ({ guestApp, books }) => {
		const author = `Sort Author ${uniqueId()}`;
		const [middle, cheapest, dearest] = await books.createMany([
			{ author, price: 20 },
			{ author, price: 9.99 },
			{ author, price: 35.5 },
		]);

		await guestApp.catalog.open({ search: author });
		await guestApp.catalog.sortBy('price-asc');

		await expect(guestApp.catalog.bookTitles).toHaveText([cheapest.title, middle.title, dearest.title]);
		await expect(guestApp.page).toHaveURL(/sort=price-asc/);

		await guestApp.catalog.sortBy('price-desc');

		await expect(guestApp.catalog.bookTitles).toHaveText([dearest.title, middle.title, cheapest.title]);
	});

	test('B4: a search with no matches tells the user that nothing was found', async ({ guestApp }) => {
		await guestApp.catalog.open();
		await guestApp.catalog.search(`no-such-book-${uniqueId()}`);

		await expect(guestApp.catalog.noResults).toBeVisible();
		await expect(guestApp.catalog.resultsCount).toHaveText('0 books found');
		await expect(guestApp.catalog.bookCards).toHaveCount(0);
	});

	test('B6: an out-of-stock book is clearly marked and cannot be added to the cart', async ({ guestApp, books }) => {
		const soldOut = await books.create({ stock: 0 });

		await guestApp.catalog.open({ search: soldOut.title });

		await expect(guestApp.catalog.outOfStockBadge(soldOut.title)).toBeVisible();
		await expect(guestApp.catalog.addToCartButton(soldOut.title)).toBeDisabled();

		await guestApp.book.open(soldOut.id);

		await expect(guestApp.book.stock).toHaveText('Out of stock');
		await expect(guestApp.book.quantityInput).toBeDisabled();
		await expect(guestApp.book.addToCartButton).toBeDisabled();
	});
});

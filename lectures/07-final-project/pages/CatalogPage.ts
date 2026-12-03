import type { Locator, Page } from '@playwright/test';
import type { BookQuery, BookSort } from '../api/types';
import type { Genre } from '../test-data/constants';
import { BasePage } from './BasePage';

export class CatalogPage extends BasePage {
	readonly searchInput: Locator;
	readonly genreSelect: Locator;
	readonly sortSelect: Locator;
	readonly searchButton: Locator;
	readonly resultsCount: Locator;
	readonly bookCards: Locator;
	readonly bookTitles: Locator;
	readonly noResults: Locator;

	constructor(page: Page) {
		super(page);
		const filters = page.getByRole('search');
		this.searchInput = filters.getByLabel('Search');
		this.genreSelect = filters.getByLabel('Genre');
		this.sortSelect = filters.getByLabel('Sort by');
		this.searchButton = filters.getByRole('button', { name: 'Search' });
		this.resultsCount = page.getByTestId('results-count');
		this.bookCards = page.getByTestId('book-card');
		this.bookTitles = this.bookCards.getByRole('heading');
		this.noResults = page.getByText('No books match your search.');
	}

	/** Opens the catalog; filters are passed in the URL, like a shared link. */
	async open(filters: BookQuery = {}): Promise<void> {
		const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
		await this.page.goto(query.size ? `/?${query}` : '/');
	}

	async search(text: string): Promise<void> {
		await this.searchInput.fill(text);
		await this.searchButton.click();
	}

	async filterByGenre(genre: Genre): Promise<void> {
		await this.genreSelect.selectOption(genre);
	}

	async sortBy(sort: BookSort): Promise<void> {
		await this.sortSelect.selectOption(sort);
	}

	card(title: string): Locator {
		return this.bookCards.filter({ has: this.page.getByRole('heading', { name: title, exact: true }) });
	}

	/** The card's only button: "Add <title> to cart", or the disabled one when out of stock. */
	addToCartButton(title: string): Locator {
		return this.card(title).getByRole('button');
	}

	outOfStockBadge(title: string): Locator {
		return this.card(title).getByText('Out of stock', { exact: true });
	}

	price(title: string): Locator {
		return this.card(title).getByTestId('book-price');
	}

	async addToCart(title: string): Promise<void> {
		await this.addToCartButton(title).click();
	}
}

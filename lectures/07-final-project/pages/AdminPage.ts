import type { Locator, Page } from '@playwright/test';
import type { BookInput } from '../api/types';
import { BasePage } from './BasePage';

/** /admin: add books, change stock, delete books. */
export class AdminPage extends BasePage {
	readonly titleInput: Locator;
	readonly authorInput: Locator;
	readonly genreSelect: Locator;
	readonly priceInput: Locator;
	readonly stockInput: Locator;
	readonly descriptionInput: Locator;
	readonly addBookButton: Locator;
	readonly bookRows: Locator;
	readonly accessDenied: Locator;

	constructor(page: Page) {
		super(page);
		const form = page.locator('#book-form');
		this.titleInput = form.getByLabel('Title');
		this.authorInput = form.getByLabel('Author');
		this.genreSelect = form.getByLabel('Genre');
		this.priceInput = form.getByLabel('Price (€)');
		this.stockInput = form.getByLabel('Stock');
		this.descriptionInput = form.getByLabel('Description');
		this.addBookButton = form.getByRole('button', { name: 'Add book' });
		this.bookRows = page.getByTestId('admin-book-row');
		this.accessDenied = page.getByTestId('access-denied');
	}

	async open(): Promise<void> {
		await this.page.goto('/admin');
	}

	row(title: string): Locator {
		return this.bookRows.filter({ hasText: title });
	}

	/** Fills only the fields that are given, so invalid (incomplete) books can be tried too. */
	async addBook(book: Partial<BookInput>): Promise<void> {
		if (book.title !== undefined) await this.titleInput.fill(book.title);
		if (book.author !== undefined) await this.authorInput.fill(book.author);
		if (book.genre !== undefined) await this.genreSelect.selectOption(book.genre);
		if (book.price !== undefined) await this.priceInput.fill(String(book.price));
		if (book.stock !== undefined) await this.stockInput.fill(String(book.stock));
		if (book.description !== undefined) await this.descriptionInput.fill(book.description);
		await this.addBookButton.click();
	}

	async setStock(title: string, stock: number): Promise<void> {
		const input = this.page.getByLabel(`Stock for ${title}`, { exact: true });
		await input.fill(String(stock));
		await input.press('Tab'); // the change is saved when the field loses focus
	}

	/** Clicks "Delete" and confirms the native 'Delete "<title>"?' dialog. */
	async deleteBook(title: string): Promise<void> {
		this.acceptNextDialog();
		await this.page.getByRole('button', { name: `Delete ${title}`, exact: true }).click();
	}
}

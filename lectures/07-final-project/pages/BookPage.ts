import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class BookPage extends BasePage {
	readonly price: Locator;
	readonly stock: Locator;
	readonly quantityInput: Locator;
	readonly addToCartButton: Locator;

	constructor(page: Page) {
		super(page);
		const book = page.locator('#book');
		this.price = book.getByTestId('book-price');
		this.stock = book.getByTestId('stock');
		this.quantityInput = book.getByLabel('Quantity');
		this.addToCartButton = book.getByRole('button', { name: 'Add to cart' });
	}

	async open(bookId: number): Promise<void> {
		await this.page.goto(`/books/${bookId}`);
	}

	async addToCart(quantity = 1): Promise<void> {
		await this.quantityInput.fill(String(quantity));
		await this.addToCartButton.click();
	}
}

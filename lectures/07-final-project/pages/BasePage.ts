// What all pages share: the header, the <h1> and the status message box.
import type { Locator, Page } from '@playwright/test';
import { Header } from './components/Header';

export abstract class BasePage {
	readonly header: Header;
	readonly heading: Locator;
	/** <p id="message" role="status">: success and error messages of the page. */
	readonly message: Locator;

	constructor(protected readonly page: Page) {
		this.header = new Header(page);
		this.heading = page.getByRole('heading', { level: 1 });
		this.message = page.locator('#message');
	}

	/**
	 * Accepts the next native confirm() dialog ("Cancel order?", "Delete book?").
	 * Registered right before the click that opens it, so no other dialog is touched.
	 */
	protected acceptNextDialog(): void {
		this.page.once('dialog', (dialog) => dialog.accept());
	}
}

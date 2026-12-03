// The header that every BookNest page shows: cart badge, greeting and "Log out".
import type { Locator, Page } from '@playwright/test';

export class Header {
	readonly cartBadge: Locator;
	readonly greeting: Locator;
	readonly logoutButton: Locator;
	readonly loginLink: Locator;
	readonly myOrdersLink: Locator;
	readonly adminLink: Locator;

	constructor(page: Page) {
		const header = page.getByRole('banner');
		this.cartBadge = header.getByTestId('cart-count');
		this.greeting = header.getByTestId('current-user');
		this.logoutButton = header.getByRole('button', { name: 'Log out' });
		this.loginLink = header.getByRole('link', { name: 'Log in' });
		this.myOrdersLink = header.getByRole('link', { name: 'My orders' });
		this.adminLink = header.getByRole('link', { name: 'Admin' });
	}

	async logout(): Promise<void> {
		await this.logoutButton.click();
	}
}

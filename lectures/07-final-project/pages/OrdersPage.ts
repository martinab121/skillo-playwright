import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** "My orders": the logged-in customer's order history. */
export class OrdersPage extends BasePage {
	readonly rows: Locator;
	readonly noOrdersMessage: Locator;

	constructor(page: Page) {
		super(page);
		this.rows = page.getByTestId('order-row');
		this.noOrdersMessage = page.getByTestId('no-orders');
	}

	async open(): Promise<void> {
		await this.page.goto('/orders');
	}

	row(orderId: number): Locator {
		return this.rows.filter({ has: this.page.getByRole('link', { name: `#${orderId}`, exact: true }) });
	}

	status(orderId: number): Locator {
		return this.row(orderId).getByTestId('order-status');
	}

	async openOrder(orderId: number): Promise<void> {
		await this.page.getByRole('link', { name: `#${orderId}`, exact: true }).click();
	}
}

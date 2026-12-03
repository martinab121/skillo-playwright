import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Order details and confirmation (/orders/:id). */
export class OrderPage extends BasePage {
	readonly status: Locator;
	readonly items: Locator;
	readonly subtotal: Locator;
	readonly discount: Locator;
	readonly shipping: Locator;
	readonly total: Locator;
	readonly shippingAddress: Locator;
	readonly cancelButton: Locator;

	constructor(page: Page) {
		super(page);
		const order = page.locator('#order');
		this.status = order.getByTestId('order-status');
		this.items = order.getByTestId('order-item');
		this.subtotal = order.getByTestId('subtotal');
		this.discount = order.getByTestId('discount');
		this.shipping = order.getByTestId('shipping');
		this.total = order.getByTestId('total');
		this.shippingAddress = order.getByTestId('shipping-address');
		this.cancelButton = order.getByRole('button', { name: 'Cancel order' });
	}

	async open(orderId: number): Promise<void> {
		await this.page.goto(`/orders/${orderId}`);
	}

	item(title: string): Locator {
		return this.items.filter({ hasText: title });
	}

	/** Clicks "Cancel order" and confirms the native "Cancel order #id?" dialog. */
	async cancel(): Promise<void> {
		this.acceptNextDialog();
		await this.cancelButton.click();
	}
}

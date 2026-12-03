import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
	readonly rows: Locator;
	readonly subtotal: Locator;
	readonly shipping: Locator;
	readonly total: Locator;
	readonly freeShippingHint: Locator;
	readonly emptyCartMessage: Locator;
	readonly checkoutLink: Locator;

	constructor(page: Page) {
		super(page);
		this.rows = page.getByTestId('cart-row');
		this.subtotal = page.getByTestId('subtotal');
		this.shipping = page.getByTestId('shipping');
		this.total = page.getByTestId('total');
		this.freeShippingHint = page.getByTestId('shipping-hint');
		this.emptyCartMessage = page.getByTestId('empty-cart');
		this.checkoutLink = page.getByRole('link', { name: 'Proceed to checkout' });
	}

	async open(): Promise<void> {
		await this.page.goto('/cart');
	}

	row(title: string): Locator {
		return this.rows.filter({ hasText: title });
	}

	quantityInput(title: string): Locator {
		return this.page.getByLabel(`Quantity for ${title}`, { exact: true });
	}

	lineTotal(title: string): Locator {
		return this.row(title).getByTestId('line-total');
	}

	/** Types the new quantity and leaves the field, which is when the cart saves it. */
	async changeQuantity(title: string, quantity: number): Promise<void> {
		await this.quantityInput(title).fill(String(quantity));
		await this.quantityInput(title).press('Tab');
	}

	async remove(title: string): Promise<void> {
		await this.page.getByRole('button', { name: `Remove ${title}`, exact: true }).click();
	}
}

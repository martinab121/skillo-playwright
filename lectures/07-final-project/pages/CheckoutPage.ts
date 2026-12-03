import type { Locator, Page } from '@playwright/test';
import type { ShippingDetails } from '../api/types';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
	readonly fullNameInput: Locator;
	readonly addressInput: Locator;
	readonly cityInput: Locator;
	readonly postcodeInput: Locator;
	readonly placeOrderButton: Locator;
	readonly promoInput: Locator;
	readonly applyPromoButton: Locator;
	readonly itemCount: Locator;
	readonly subtotal: Locator;
	readonly discount: Locator;
	readonly shipping: Locator;
	readonly total: Locator;

	constructor(page: Page) {
		super(page);
		const form = page.locator('#checkout-form');
		this.fullNameInput = form.getByLabel('Full name');
		this.addressInput = form.getByLabel('Address');
		this.cityInput = form.getByLabel('City');
		this.postcodeInput = form.getByLabel('Postcode');
		this.placeOrderButton = form.getByRole('button', { name: 'Place order' });

		const promo = page.locator('#promo-form');
		this.promoInput = promo.getByLabel('Promo code');
		this.applyPromoButton = promo.getByRole('button', { name: 'Apply' });

		this.itemCount = page.getByTestId('item-count');
		this.subtotal = page.getByTestId('subtotal');
		this.discount = page.getByTestId('discount');
		this.shipping = page.getByTestId('shipping');
		this.total = page.getByTestId('total');
	}

	async open(): Promise<void> {
		await this.page.goto('/checkout');
	}

	async applyPromo(code: string): Promise<void> {
		await this.promoInput.fill(code);
		await this.applyPromoButton.click();
	}

	async fillShipping({ fullName, address, city, postcode }: ShippingDetails): Promise<void> {
		await this.fullNameInput.fill(fullName);
		await this.addressInput.fill(address);
		await this.cityInput.fill(city);
		await this.postcodeInput.fill(postcode);
	}

	async placeOrder(shipping: ShippingDetails): Promise<void> {
		await this.fillShipping(shipping);
		await this.placeOrderButton.click();
	}
}

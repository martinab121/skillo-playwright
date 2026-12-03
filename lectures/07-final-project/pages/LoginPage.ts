import type { Locator, Page } from '@playwright/test';
import type { Credentials } from '../api/types';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
	readonly emailInput: Locator;
	readonly passwordInput: Locator;
	readonly submitButton: Locator;

	constructor(page: Page) {
		super(page);
		const form = page.locator('#login-form');
		this.emailInput = form.getByLabel('Email');
		this.passwordInput = form.getByLabel('Password');
		this.submitButton = form.getByRole('button', { name: 'Log in' });
	}

	async open(): Promise<void> {
		await this.page.goto('/login');
	}

	async login({ email, password }: Credentials): Promise<void> {
		await this.emailInput.fill(email);
		await this.passwordInput.fill(password);
		await this.submitButton.click();
	}
}

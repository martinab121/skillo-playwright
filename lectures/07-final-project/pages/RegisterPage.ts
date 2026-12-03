import type { Locator, Page } from '@playwright/test';
import type { RegisterInput } from '../api/types';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
	readonly nameInput: Locator;
	readonly emailInput: Locator;
	readonly passwordInput: Locator;
	readonly submitButton: Locator;

	constructor(page: Page) {
		super(page);
		const form = page.locator('#register-form');
		this.nameInput = form.getByLabel('Full name');
		this.emailInput = form.getByLabel('Email');
		this.passwordInput = form.getByLabel('Password');
		this.submitButton = form.getByRole('button', { name: 'Register' });
	}

	async open(): Promise<void> {
		await this.page.goto('/register');
	}

	async register({ name, email, password }: RegisterInput): Promise<void> {
		await this.nameInput.fill(name);
		await this.emailInput.fill(email);
		await this.passwordInput.fill(password);
		await this.submitButton.click();
	}
}

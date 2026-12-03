// Area A - Accounts and access.
import { expect, test } from '../../fixtures/test';
import { buildUser } from '../../test-data/factories';
import { invalidRegistrations } from '../../test-data/registration-cases';
import { demoUsers } from '../../test-data/users';

test.describe('Accounts and access', () => {
	test('A1: a new visitor can create an account and then log in with it', async ({ guestApp }) => {
		const visitor = buildUser();

		await guestApp.register.open();
		await guestApp.register.register(visitor);

		await expect(guestApp.page).toHaveURL(/\/login\?registered=1$/);
		await expect(guestApp.login.message).toHaveText('Account created. You can log in now.');

		await guestApp.login.login(visitor);

		// Back on the catalog (it adds its default filters to the URL: /?search=&genre=&sort=title).
		await expect(guestApp.catalog.heading).toHaveText('Book catalog');
		await expect(guestApp.header.greeting).toHaveText(`Hello, ${visitor.name}`);
		await expect(guestApp.header.logoutButton).toBeVisible();
	});

	for (const { rule, input, error } of invalidRegistrations) {
		test(`A2: registration is rejected and explained when the ${rule}`, async ({ guestApp }) => {
			await guestApp.register.open();
			await guestApp.register.register(buildUser(input));

			await expect(guestApp.register.message).toHaveText(error);
			await expect(guestApp.page).toHaveURL(/\/register$/);
		});
	}

	test('A4: wrong credentials do not log the user in and the user is told why', async ({ guestApp }) => {
		await guestApp.login.open();
		await guestApp.login.login({ email: demoUsers.customer.email, password: 'Wrong-password-1' });

		await expect(guestApp.login.message).toHaveText('Invalid email or password');
		await expect(guestApp.page).toHaveURL(/\/login$/);
		await expect(guestApp.header.loginLink).toBeVisible();
		await expect(guestApp.header.greeting).toBeHidden();
	});

	test('A5: after logging out the cart is protected again and the old session token stops working', async ({
		customer,
		customerApp,
	}) => {
		await customerApp.cart.open();
		await expect(customerApp.header.greeting).toHaveText(`Hello, ${customer.user.name}`);

		await customerApp.header.logout();

		await expect(customerApp.page).toHaveURL(/\/login\?loggedOut=1$/);
		await expect(customerApp.login.message).toHaveText('You have been logged out');

		await customerApp.cart.open();
		await expect(customerApp.page).toHaveURL(/\/login\?returnTo=%2Fcart$/);

		const me = await customer.api.auth.me();
		expect(me.status()).toBe(401);
		expect(await me.json()).toEqual({ error: 'Authentication required' });
	});

	test('A6: a guest who opens a protected page logs in and lands on the page they wanted', async ({
		customer,
		guestApp,
	}) => {
		await guestApp.orders.open();

		await expect(guestApp.page).toHaveURL(/\/login\?returnTo=%2Forders$/);

		await guestApp.login.login(customer.credentials);

		await expect(guestApp.page).toHaveURL(/\/orders$/);
		await expect(guestApp.orders.heading).toHaveText('My orders');
		await expect(guestApp.orders.noOrdersMessage).toHaveText('You have not placed any orders yet.');
	});
});

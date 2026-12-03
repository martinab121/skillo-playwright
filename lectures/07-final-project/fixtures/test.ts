// The custom `test` every spec imports. It provides ready objects, so tests read like
// business stories and contain no setup boilerplate:
//
//   api           BookNestApi as a guest (no token)
//   adminApi      BookNestApi logged in as the admin
//   books         BookFactory: fresh books through the API, deleted after the test
//   customers     creates more unique customers (for "customer A vs customer B" cases)
//   customer      a brand-new customer, logged in through the API
//   guestApp      page objects on a browser tab without a session
//   customerApp   page objects on a tab where `customer` is already logged in
//   adminApp      page objects on a tab where the admin is already logged in
//
// Login for the UI is done through the API and injected into localStorage (the app keeps
// its session there), so no test clicks through the login form unless login IS the test.
// Fixtures are created only when a test asks for them, and all of them clean up after
// themselves, even when the test fails.
import { test as base, expect, type Browser, type Page } from '@playwright/test';
import { BookNestApi } from '../api/BookNestApi';
import { expectBody } from '../api/response';
import { Session } from '../api/Session';
import type { Credentials, LoginResponse, RegisterInput, User } from '../api/types';
import { BASE_URL } from '../config/env';
import { BookNestApp } from '../pages/BookNestApp';
import { SESSION_STORAGE_KEYS } from '../test-data/constants';
import { buildUser } from '../test-data/factories';
import { demoUsers } from '../test-data/users';
import { BookFactory } from './BookFactory';

export interface CustomerFactory {
	/** Registers a unique customer through the API and logs them in. */
	create(overrides?: Partial<RegisterInput>): Promise<Session>;
}

type Fixtures = {
	api: BookNestApi;
	adminApi: BookNestApi;
	books: BookFactory;
	customers: CustomerFactory;
	customer: Session;
	guestApp: BookNestApp;
	customerApp: BookNestApp;
	adminApp: BookNestApp;
};

async function logIn(api: BookNestApi, credentials: Credentials): Promise<Session> {
	const { token, user } = await expectBody<LoginResponse>(await api.auth.login(credentials), 200);
	return new Session(user, credentials, api.withToken(token));
}

/** Opens a new browser tab that is already logged in, exactly like after a UI login. */
async function openLoggedInPage(browser: Browser, { token, user }: LoginResponse): Promise<Page> {
	const context = await browser.newContext({
		baseURL: BASE_URL,
		storageState: {
			cookies: [],
			origins: [
				{
					origin: new URL(BASE_URL).origin,
					localStorage: [
						{ name: SESSION_STORAGE_KEYS.token, value: token },
						{ name: SESSION_STORAGE_KEYS.user, value: JSON.stringify(user) },
					],
				},
			],
		},
	});
	return context.newPage();
}

export const test = base.extend<Fixtures>({
	api: async ({ request }, use) => {
		await use(new BookNestApi(request));
	},

	adminApi: async ({ api }, use) => {
		const admin = await logIn(api, demoUsers.admin);
		await use(admin.api);
		await admin.api.auth.logout();
	},

	books: async ({ adminApi }, use) => {
		const books = new BookFactory(adminApi);
		await use(books);
		await books.cleanUp();
	},

	customers: async ({ api }, use) => {
		const created: Session[] = [];
		await use({
			async create(overrides = {}) {
				const input = buildUser(overrides);
				await expectBody<User>(await api.auth.register(input), 201);
				const session = await logIn(api, input);
				created.push(session);
				return session;
			},
		});
		for (const session of created) await session.cleanUp();
	},

	customer: async ({ customers }, use) => {
		await use(await customers.create());
	},

	guestApp: async ({ page }, use) => {
		await use(new BookNestApp(page));
	},

	customerApp: async ({ browser, customer }, use) => {
		const page = await openLoggedInPage(browser, customer.login);
		await use(new BookNestApp(page));
		await page.context().close();
	},

	adminApp: async ({ browser, api }, use) => {
		// A separate admin session from `adminApi`, so logging out in the UI never breaks cleanup.
		const admin = await logIn(api, demoUsers.admin);
		const page = await openLoggedInPage(browser, admin.login);
		await use(new BookNestApp(page));
		await page.context().close();
		await admin.api.auth.logout();
	},
});

export { expect };

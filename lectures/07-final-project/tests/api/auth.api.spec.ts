// API contract - accounts (areas A and G).
import { expect, test } from '../../fixtures/test';
import type { ApiError, LoginResponse, User } from '../../api/types';
import { buildUser } from '../../test-data/factories';
import { invalidRegistrations } from '../../test-data/registration-cases';
import { demoUsers } from '../../test-data/users';

test.describe('Auth API', () => {
	test('G1 G5: registering returns 201 with the new profile and never the password', async ({ api }) => {
		const input = buildUser({ email: `New.${buildUser().email}` });

		const response = await api.auth.register(input);

		expect(response.status()).toBe(201);
		const user = (await response.json()) as User;
		expect(user).toEqual({
			id: expect.any(Number),
			name: input.name,
			email: input.email.toLowerCase(),
			role: 'customer',
		});
		expect(user).not.toHaveProperty('password');

		const login = await api.auth.login(input);
		expect(login.status()).toBe(200);
		const { token, user: loggedIn } = (await login.json()) as LoginResponse;
		expect(token).toEqual(expect.any(String));
		expect(loggedIn).toEqual(user);

		const me = await api.withToken(token).auth.me();
		expect(me.status()).toBe(200);
		expect(await me.json()).toEqual(user);
	});

	test('A3 G3: an email that is already registered cannot be used again, in any letter case', async ({
		api,
		customer,
	}) => {
		const response = await api.auth.register(buildUser({ email: customer.user.email.toUpperCase() }));

		expect(response.status()).toBe(409);
		expect(await response.json()).toEqual({ error: 'Email is already registered' });
	});

	for (const { rule, input, error } of invalidRegistrations) {
		test(`G3: registration returns 400 when the ${rule}`, async ({ api }) => {
			const response = await api.auth.register(buildUser(input));

			expect(response.status()).toBe(400);
			expect((await response.json()) as ApiError).toEqual({ error });
		});
	}

	test('A4: login with a wrong password returns 401 and no token', async ({ api }) => {
		const response = await api.auth.login({ email: demoUsers.customer.email, password: 'Wrong-password-1' });

		expect(response.status()).toBe(401);
		expect(await response.json()).toEqual({ error: 'Invalid email or password' });
	});

	test('A5 G2: logging out returns 204 and the old token is rejected with 401 afterwards', async ({ customer }) => {
		const logout = await customer.api.auth.logout();
		expect(logout.status()).toBe(204);

		const me = await customer.api.auth.me();
		expect(me.status()).toBe(401);
		expect(await me.json()).toEqual({ error: 'Authentication required' });

		const cart = await customer.api.cart.get();
		expect(cart.status()).toBe(401);
	});
});

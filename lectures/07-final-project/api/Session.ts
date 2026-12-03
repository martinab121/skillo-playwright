// A logged-in user (customer or admin) with business-level API shortcuts for test SETUP:
// "put these books in my cart", "place an order". Tests use them to prepare state quickly,
// then check the behaviour under test through the UI or the API.
import { buildShipping } from '../test-data/factories';
import type { BookNestApi } from './BookNestApi';
import { expectBody } from './response';
import type { Cart, Credentials, LoginResponse, Order, PlaceOrderInput, User } from './types';

export class Session {
	constructor(
		readonly user: User,
		readonly credentials: Credentials,
		readonly api: BookNestApi,
	) {}

	get token(): string {
		return this.api.token ?? '';
	}

	/** What the browser stores in localStorage after a UI login. */
	get login(): LoginResponse {
		return { token: this.token, user: this.user };
	}

	async addToCart(bookId: number, quantity = 1): Promise<Cart> {
		return expectBody<Cart>(await this.api.cart.add({ bookId, quantity }), 201);
	}

	async cart(promo?: string): Promise<Cart> {
		return expectBody<Cart>(await this.api.cart.get(promo), 200);
	}

	async placeOrder(input: Partial<PlaceOrderInput> = {}): Promise<Order> {
		const response = await this.api.orders.place({ shipping: buildShipping(), ...input });
		return expectBody<Order>(response, 201);
	}

	/** Fills the cart and places an order in one step. */
	async buy(items: { bookId: number; quantity?: number }[], input: Partial<PlaceOrderInput> = {}): Promise<Order> {
		for (const { bookId, quantity } of items) await this.addToCart(bookId, quantity);
		return this.placeOrder(input);
	}

	/**
	 * Leaves no shared state behind: cancels placed orders (their books go back into stock),
	 * empties the cart and ends the session. Accounts and orders cannot be deleted through
	 * the API; they are unique per test and disappear when the server restarts.
	 * Status codes are not asserted: the test itself may already have logged out.
	 */
	async cleanUp(): Promise<void> {
		const orders = await this.api.orders.list();
		if (orders.ok()) {
			for (const order of (await orders.json()) as Order[]) {
				if (order.status === 'placed') await this.api.orders.cancel(order.id);
			}
		}
		const cart = await this.api.cart.get();
		if (cart.ok()) {
			for (const item of ((await cart.json()) as Cart).items) await this.api.cart.remove(item.bookId);
		}
		await this.api.auth.logout();
	}
}

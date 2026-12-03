// One entry point to every API client, all acting as the same caller (guest or a token).
//
//   const api = new BookNestApi(request);          // guest
//   const asMaria = api.withToken(token);          // logged-in user
//   await asMaria.cart.add({ bookId: 4 });
import type { APIRequestContext } from '@playwright/test';
import { AuthApi } from './clients/AuthApi';
import { BooksApi } from './clients/BooksApi';
import { CartApi } from './clients/CartApi';
import { OrdersApi } from './clients/OrdersApi';
import { PromoApi } from './clients/PromoApi';

export class BookNestApi {
	readonly auth: AuthApi;
	readonly books: BooksApi;
	readonly cart: CartApi;
	readonly orders: OrdersApi;
	readonly promo: PromoApi;

	constructor(
		private readonly request: APIRequestContext,
		readonly token?: string,
	) {
		this.auth = new AuthApi(request, token);
		this.books = new BooksApi(request, token);
		this.cart = new CartApi(request, token);
		this.orders = new OrdersApi(request, token);
		this.promo = new PromoApi(request, token);
	}

	withToken(token: string): BookNestApi {
		return new BookNestApi(this.request, token);
	}
}

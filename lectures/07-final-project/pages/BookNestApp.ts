// All page objects for one browser tab. Fixtures hand tests a ready app per role:
//   guestApp.catalog.open()   customerApp.cart.changeQuantity(...)   adminApp.admin.addBook(...)
import type { Page } from '@playwright/test';
import { AdminPage } from './AdminPage';
import { BookPage } from './BookPage';
import { CartPage } from './CartPage';
import { CatalogPage } from './CatalogPage';
import { CheckoutPage } from './CheckoutPage';
import { Header } from './components/Header';
import { LoginPage } from './LoginPage';
import { OrderPage } from './OrderPage';
import { OrdersPage } from './OrdersPage';
import { RegisterPage } from './RegisterPage';

export class BookNestApp {
	readonly header: Header;
	readonly catalog: CatalogPage;
	readonly book: BookPage;
	readonly login: LoginPage;
	readonly register: RegisterPage;
	readonly cart: CartPage;
	readonly checkout: CheckoutPage;
	readonly orders: OrdersPage;
	readonly order: OrderPage;
	readonly admin: AdminPage;

	/** The tab itself, for URL assertions: expect(app.page).toHaveURL(...). */
	constructor(readonly page: Page) {
		this.header = new Header(page);
		this.catalog = new CatalogPage(page);
		this.book = new BookPage(page);
		this.login = new LoginPage(page);
		this.register = new RegisterPage(page);
		this.cart = new CartPage(page);
		this.checkout = new CheckoutPage(page);
		this.orders = new OrdersPage(page);
		this.order = new OrderPage(page);
		this.admin = new AdminPage(page);
	}
}

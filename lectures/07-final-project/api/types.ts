// Request and response models of the BookNest REST API (TASK.md, "API reference").
import type { Genre } from '../test-data/constants';

export type Role = 'admin' | 'customer';

export interface Credentials {
	email: string;
	password: string;
}

export interface RegisterInput extends Credentials {
	name: string;
}

/** A user as the API returns it - never with a password. */
export interface User {
	id: number;
	name: string;
	email: string;
	role: Role;
}

export interface LoginResponse {
	token: string;
	user: User;
}

export interface ApiError {
	error: string;
}

export interface BookInput {
	title: string;
	author: string;
	genre: Genre;
	price: number;
	stock: number;
	description?: string;
}

export interface Book extends Required<BookInput> {
	id: number;
	inStock: boolean;
	rating: number;
}

export type BookSort = 'title' | 'price-asc' | 'price-desc' | 'rating';

export interface BookQuery {
	search?: string;
	genre?: Genre | '';
	sort?: BookSort;
}

export interface CartItemInput {
	bookId: number;
	quantity?: number;
}

export interface LineItem {
	bookId: number;
	title: string;
	price: number;
	quantity: number;
	lineTotal: number;
}

export interface PriceSummary {
	subtotal: number;
	discountPercent: number;
	discount: number;
	shipping: number;
	total: number;
}

export interface Cart extends PriceSummary {
	items: LineItem[];
	itemCount: number;
}

export interface ShippingDetails {
	fullName: string;
	address: string;
	city: string;
	postcode: string;
}

export interface PlaceOrderInput {
	shipping: ShippingDetails;
	promoCode?: string;
}

export type OrderStatus = 'placed' | 'cancelled';

export interface Order extends PriceSummary {
	id: number;
	userId: number;
	status: OrderStatus;
	createdAt: string;
	shippingAddress: ShippingDetails;
	promoCode: string | null;
	items: LineItem[];
}

export interface Promo {
	code: string;
	percent: number;
}

import type { APIResponse } from '@playwright/test';
import type { CartItemInput } from '../types';
import { ApiClient } from './ApiClient';

export class CartApi extends ApiClient {
	get(promo?: string): Promise<APIResponse> {
		return this.request.get('/api/cart', this.options({ params: promo ? { promo } : undefined }));
	}

	add(item: CartItemInput): Promise<APIResponse> {
		return this.request.post('/api/cart/items', this.options({ data: item }));
	}

	updateQuantity(bookId: number, quantity: number): Promise<APIResponse> {
		return this.request.patch(`/api/cart/items/${bookId}`, this.options({ data: { quantity } }));
	}

	remove(bookId: number): Promise<APIResponse> {
		return this.request.delete(`/api/cart/items/${bookId}`, this.options());
	}
}

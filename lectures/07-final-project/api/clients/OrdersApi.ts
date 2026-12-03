import type { APIResponse } from '@playwright/test';
import type { PlaceOrderInput } from '../types';
import { ApiClient } from './ApiClient';

export class OrdersApi extends ApiClient {
	place(input: PlaceOrderInput): Promise<APIResponse> {
		return this.request.post('/api/orders', this.options({ data: input }));
	}

	list(): Promise<APIResponse> {
		return this.request.get('/api/orders', this.options());
	}

	get(id: number): Promise<APIResponse> {
		return this.request.get(`/api/orders/${id}`, this.options());
	}

	cancel(id: number): Promise<APIResponse> {
		return this.request.post(`/api/orders/${id}/cancel`, this.options());
	}
}

import type { APIResponse } from '@playwright/test';
import { ApiClient } from './ApiClient';

export class PromoApi extends ApiClient {
	get(code: string): Promise<APIResponse> {
		return this.request.get(`/api/promo/${encodeURIComponent(code)}`, this.options());
	}
}

import type { APIResponse } from '@playwright/test';
import type { BookInput, BookQuery } from '../types';
import { ApiClient } from './ApiClient';

export class BooksApi extends ApiClient {
	genres(): Promise<APIResponse> {
		return this.request.get('/api/genres', this.options());
	}

	/** Accepts any query, so negative tests can send unsupported values such as sort=cheapest. */
	list(query: BookQuery | Record<string, string> = {}): Promise<APIResponse> {
		return this.request.get('/api/books', this.options({ params: { ...query } }));
	}

	get(id: number): Promise<APIResponse> {
		return this.request.get(`/api/books/${id}`, this.options());
	}

	/** `input` is `unknown` on purpose: negative tests send invalid bodies. */
	create(input: BookInput | Record<string, unknown>): Promise<APIResponse> {
		return this.request.post('/api/books', this.options({ data: input }));
	}

	update(id: number, changes: Partial<BookInput>): Promise<APIResponse> {
		return this.request.patch(`/api/books/${id}`, this.options({ data: changes }));
	}

	delete(id: number): Promise<APIResponse> {
		return this.request.delete(`/api/books/${id}`, this.options());
	}
}

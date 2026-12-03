// Base class of all API clients: knows the request context and (optionally) the session
// token, and adds "Authorization: Bearer <token>" to every call.
//
// Clients return the raw APIResponse, so tests can check status codes, headers and error
// bodies - which negative tests need. Use expectBody() (../response.ts) for typed bodies.
import type { APIRequestContext } from '@playwright/test';

type Query = Record<string, string | number | boolean>;

export interface RequestOptions {
	data?: unknown;
	params?: Query;
}

export abstract class ApiClient {
	constructor(
		protected readonly request: APIRequestContext,
		protected readonly token?: string,
	) {}

	protected options({ data, params }: RequestOptions = {}) {
		const headers: Record<string, string> = {};
		if (this.token) headers.Authorization = `Bearer ${this.token}`;
		return { data, params, headers };
	}
}

import type { APIResponse } from '@playwright/test';
import type { Credentials, RegisterInput } from '../types';
import { ApiClient } from './ApiClient';

export class AuthApi extends ApiClient {
	register(input: RegisterInput): Promise<APIResponse> {
		return this.request.post('/api/auth/register', this.options({ data: input }));
	}

	login(credentials: Credentials): Promise<APIResponse> {
		return this.request.post('/api/auth/login', this.options({ data: credentials }));
	}

	logout(): Promise<APIResponse> {
		return this.request.post('/api/auth/logout', this.options());
	}

	me(): Promise<APIResponse> {
		return this.request.get('/api/auth/me', this.options());
	}
}

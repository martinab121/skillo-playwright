// Turns an APIResponse into a typed body after checking the status code.
// Used for SETUP and cleanup (seeding data through the API). The message includes the
// response body, so a failing setup step explains itself in the report.
import { expect, type APIResponse } from '@playwright/test';

export async function expectBody<T>(response: APIResponse, status: number): Promise<T> {
	expect(response.status(), `${response.url()} answered: ${await response.text()}`).toBe(status);
	return (await response.json()) as T;
}

export async function expectNoContent(response: APIResponse): Promise<void> {
	expect(response.status(), `${response.url()} answered: ${await response.text()}`).toBe(204);
}

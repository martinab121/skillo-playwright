// HOMEWORK: Test the new "Delete" button on the posts page (instructions: homework/README.md).
//
// Fixtures used (the same ones ui-tests/posts.spec.ts uses):
//   postsPage -> PostsPage page object, the browser is already signed in as the QA user
//   posts     -> posts.create({ ... }) seeds a post through the API and deletes it after the test
//   postsApi  -> PostsApiClient, signed in as the QA user, for checking or changing data
import { test, expect } from '../fixtures/ui.fixture';

// Seed data owned by the admin. Read it only, never change or delete it.
const ADMIN_POST_TITLE = 'Welcome to the team blog';

test.describe('Delete a post', () => {
	// UI does the action -> the API proves it really happened.
	test('1. a post deleted in the UI is removed from the API', async ({ posts, postsPage, postsApi }) => {
		// Arrange
		const post = await posts.create({ published: true });

		// Act
		await postsPage.goto();
		await postsPage.deletePost(post.title);

		// Assert: the UI
		await expect(postsPage.status).toHaveText(`Post "${post.title}" deleted`);
		await expect(postsPage.post(post.title)).toHaveCount(0);

		// Assert: the API
		const response = await postsApi.get(post.id);
		expect(response.status()).toBe(404);
	});

	// The API does the action -> the UI must show the new state.
	test('2. a post deleted through the API disappears from the UI after reload', async ({ posts, postsPage, postsApi }) => {
		// Arrange
		const post = await posts.create({ published: true });
		await postsPage.goto();
		// Prove the "before" state, otherwise the final check could pass on an empty page.
		await expect(postsPage.post(post.title)).toBeVisible();

		// Act
		const response = await postsApi.delete(post.id);
		expect(response.status()).toBe(204);

		// Assert
		await postsPage.goto();
		await expect(postsPage.list).toBeVisible();
		await expect(postsPage.post(ADMIN_POST_TITLE)).toBeVisible();
		await expect(postsPage.post(post.title)).toHaveCount(0);
	});

	// The UI follows the same rule as the API: only the author (or an admin) may delete a post.
	test('3. the Delete button is shown only on your own posts', async ({ posts, postsPage }) => {
		// Arrange
		const post = await posts.create({ published: true });

		// Act
		await postsPage.goto();

		// Assert
		await expect(postsPage.deleteButton(post.title)).toBeVisible();
		// The admin's post is on the page, but without a Delete button.
		await expect(postsPage.post(ADMIN_POST_TITLE)).toBeVisible();
		await expect(postsPage.deleteButton(ADMIN_POST_TITLE)).toHaveCount(0);
	});

	// Bonus: the page is stale (the post was deleted elsewhere) and the user still clicks Delete.
	test('4. bonus: deleting a post that is already gone shows the API error', async ({ page, posts, postsPage, postsApi }) => {
		// Arrange: the page shows the post, then it is deleted through the API (no reload).
		const post = await posts.create({ published: true });
		await postsPage.goto();
		await expect(postsPage.deleteButton(post.title)).toBeVisible();
		expect((await postsApi.delete(post.id)).status()).toBe(204);

		// Act: click Delete on the stale post and catch the request the UI sends.
		const deleteResponse = page.waitForResponse(
			(response) => response.request().method() === 'DELETE' && response.url().endsWith(`/api/posts/${post.id}`),
		);
		await postsPage.deletePost(post.title);

		// Assert: the API answered 404 and the UI shows its error message.
		expect((await deleteResponse).status()).toBe(404);
		await expect(postsPage.status).toHaveText(`Post ${post.id} not found`);
		// The page reloads the list after the error, so the stale post disappears.
		await expect(postsPage.post(post.title)).toHaveCount(0);
	});
});

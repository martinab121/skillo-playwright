// BookNest final project - Playwright configuration.
//
// From the repository root:
//   npm run test:final                           everything (API + Chrome + Firefox)
//   npm run test:final -- --project=chrome       UI tests in Chrome only
//   npm run test:final -- --project=firefox      UI tests in Firefox only
//   npm run test:final -- --project=api          API tests only
//   npm run test:final -- --shard=1/2            first half (then --shard=2/2)
import { defineConfig, devices } from '@playwright/test';
import { join } from 'node:path';
import { BASE_URL, IS_CI, PORT, START_LOCAL_SERVER } from './config/env';

export default defineConfig({
	testDir: './tests',
	fullyParallel: true,
	forbidOnly: IS_CI,
	retries: IS_CI ? 2 : 0,
	timeout: 30_000,
	expect: { timeout: 10_000 }, // generous for slow, loaded CI machines; passing checks return immediately

	// In CI each shard also writes a blob report; the workflow merges them into one HTML report.
	// An absolute path, because the blob reporter resolves a relative one from the working
	// directory (the repo root), not from this config file.
	reporter: IS_CI
		? [['blob', { outputDir: join(__dirname, 'blob-report') }], ['html', { outputFolder: 'playwright-report', open: 'never' }], ['github']]
		: [['html', { outputFolder: 'playwright-report', open: 'never' }], ['list']],
	outputDir: 'test-results',

	// Playwright starts BookNest (and stops it afterwards). Every run starts from fresh
	// in-memory data. A server you already started by hand is reused outside CI.
	webServer: START_LOCAL_SERVER
		? {
				command: 'node app/server.mjs',
				url: `${BASE_URL}/api/health`,
				reuseExistingServer: !IS_CI,
				env: { PORT: String(PORT) },
				timeout: 30_000,
			}
		: undefined,

	use: {
		baseURL: BASE_URL,
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
		video: 'retain-on-failure',
	},

	projects: [
		// API tests need no browser and run once, not once per browser.
		{ name: 'api', testDir: './tests/api' },

		{ name: 'chrome', testDir: './tests/ui', use: { ...devices['Desktop Chrome'] } },
		{ name: 'firefox', testDir: './tests/ui', use: { ...devices['Desktop Firefox'] } },
	],
});

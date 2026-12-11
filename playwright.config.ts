import { defineConfig } from '@playwright/test';

export default defineConfig({
	webServer: {
		command: 'bun run --bun build && bun run preview -- --host 127.0.0.1 --port 4173 --strictPort',
		url: 'http://127.0.0.1:4173'
	},
	use: {
		baseURL: 'http://127.0.0.1:4173'
	},
	testMatch: '**/*.e2e.{ts,js}'
});

import { defineConfig, devices } from '@playwright/test';
// GRIDZERO_DIST=dist-moved tests the gridzero.win build on its own port.
const dist = process.env.GRIDZERO_DIST ?? 'dist';
const port = dist === 'dist' ? 4322 : 4323;
export default defineConfig({
  testDir: './tests/browser',
  timeout: 30_000,
  fullyParallel: true,
  workers: 3,
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'iphone-webkit', use: { ...devices['iPhone 13'], browserName: 'webkit' } },
  ],
  webServer: { command: `python3 tools/serve_site.py --port ${port}`, url: `http://127.0.0.1:${port}`, env: { GRIDZERO_DIST: dist }, reuseExistingServer: !process.env.CI },
});

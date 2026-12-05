import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://127.0.0.1:4177', channel: process.env.MATHLAB_CHROME ? 'chrome' : undefined },
  webServer: {
    command: 'npm run preview',
    url: 'http://127.0.0.1:4177',
    reuseExistingServer: !process.env.CI
  }
});

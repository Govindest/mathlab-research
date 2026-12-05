import { defineConfig } from '@playwright/test';

const productionUrl = process.env.MATHLAB_TEST_URL;

export default defineConfig({
  testDir: './tests',
  use: { baseURL: productionUrl || 'http://127.0.0.1:4177', channel: process.env.MATHLAB_CHROME ? 'chrome' : undefined },
  webServer: productionUrl ? undefined : {
    command: 'npm run preview',
    url: 'http://127.0.0.1:4177',
    reuseExistingServer: !process.env.CI
  }
});

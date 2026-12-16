import { test, expect } from '@playwright/test';

// A1: record this test with codegen, paste it here, then clean it up.
//   Terminal 1: npm run test:ui          (starts the API and the web app, keep it open)
//   Terminal 2: npm run codegen
// In the codegen browser: search for "party", open the Welcome Party.
// Then: remove the steps you do not need, and add assertions (codegen records no checks):
// one card is shown, the event page's heading is "Welcome Party", the location is shown.
test.fixme('A1: searching for "party" shows only the Welcome Party', async ({ page }) => {
  await page.goto('/');
  // paste the recorded steps here
  expect(true).toBe(true); // replace with real assertions
});

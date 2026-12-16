import { test, expect } from '@playwright/test';
import { STATE } from '../test-env';

test.fixme('D5: an organiser creates an event and a student books it', async ({ browser }) => {
  // Two users in one test: one browser context each.
  //   const organiserContext = await browser.newContext({ storageState: STATE.organiser });
  //   const organiser = await organiserContext.newPage();
  // 1. The organiser creates an event with 2 seats using the form (a date in the future!).
  // 2. The student finds it on the home page and books both seats.
  // 3. The organiser reloads the event page: "This event is full."
  // Close both contexts at the end.
});

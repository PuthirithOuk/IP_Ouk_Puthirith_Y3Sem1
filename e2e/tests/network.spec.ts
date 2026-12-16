import { test, expect } from '../fixtures';
import { API_URL, STATE, WEB_URL } from '../test-env';

test.fixme('E1: a slow API shows "Loading..." first', async ({ page }) => {
  // page.route(`${API_URL}/events`, ...): wait 1.5 s, then route.continue().
  // Expect the status "Loading...", then the Git Workshop link, then no status.
});

test.describe('as a student', () => {
  test.use({ storageState: STATE.student });

  test.fixme('E2: the API error of a booking is shown on the page', async ({ page, createEvent }) => {
    // Answer POST /events/:id/bookings yourself with route.fulfill:
    //   status 409, json { statusCode: 409, message: 'Only 1 seat(s) left', error: 'Conflict' }
    // Expect that alert on the page, and the Book button enabled again.
  });
});

test.describe('with an expired token', () => {
  // E3: give this describe a storageState written by hand (an object, not a file):
  // origin WEB_URL, localStorage campus-events-token = 'expired.token.value'

  test.fixme('E3: the app logs you out instead of breaking', async ({ page }) => {
    // Wait for the response of GET /auth/me (page.waitForResponse) and expect 401.
    // Expect the "Log in" link, the event list, and no token left in localStorage
    // (page.evaluate(() => localStorage.getItem('campus-events-token'))).
  });
});

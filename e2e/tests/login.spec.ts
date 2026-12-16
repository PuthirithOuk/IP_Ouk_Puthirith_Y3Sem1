import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { STATE, users } from '../test-env';

test.describe('logged out', () => {
  test.fixme('C1: an empty form shows errors and sends nothing', async ({ page }) => {
    // Record the requests the page sends: page.on('request', req => ...)
    // Submit the empty login form. Expect "Enter a valid email address." and
    // "Enter your password.", and no request to /auth/.
  });

  test.fixme('C2: a wrong password shows the API error', async ({ page }) => {
    // Use the LoginPage page object. Expect the alert "Invalid email or password"
    // and the URL still /login.
  });

  test.fixme('C3: a new student creates an account and is logged in', async ({ page }) => {
    // Switch the login page to "Create an account". Use a unique email
    // (`lina.${Date.now()}@example.edu`) so the test can run again.
    // Expect the home page, the new name in the header and a "Log out" button.
  });
});

test.describe('logged in as a student', () => {
  // Needs C5 (the student's saved state)
  test.use({ storageState: STATE.student });

  test.fixme('C4: a student who opens /events/new is sent back with a notice', async ({ page }) => {
    // Expect the URL /?denied=1, the alert "Only organisers can create events."
    // and no "New event" link.
  });

  test.fixme('C6: logging out hides the private pages', async ({ page }) => {
    // Log out with the header button. Expect "Log in", no "My bookings",
    // and /my-bookings now redirects to /login?redirect=/my-bookings.
  });
});

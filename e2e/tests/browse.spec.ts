import { test, expect } from '@playwright/test';

// Part B: logged out. Other tests create events while these run,
// so never count "all events": look for the seeded events by name.
// Remove .fixme when you start a test.

test.fixme('B1: the category filter shows only sport events', async ({ page }) => {
  // Choose "Sport" in the Category select (role combobox).
  // Expect exactly one card (role article) containing Football Friday,
  // and the Git Workshop link hidden.
});

test.fixme('B2: a search with no match says so', async ({ page }) => {
  // Search for something no event has. Expect "No events match your search." and 0 cards.
});

test.fixme('B3: a full event cannot be booked', async ({ page }) => {
  // Open Football Friday from the list (22 of 22 seats taken).
  // Expect its heading, "This event is full." and no "Log in to book" link.
});

test.fixme('B4: unknown pages and unknown events show a message', async ({ page }) => {
  // 1. /this/page/does/not/exist: heading "Page not found"; "Back to events" goes to /
  // 2. /events/99999: an alert containing "Event 99999 not found"
});

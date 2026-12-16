import { test, expect } from '../fixtures';
import { STATE } from '../test-env';

// Part D: every test starts logged in as Dara (needs C5)
// and gets its own event from the createEvent fixture (see fixtures.ts):
//   const event = await createEvent({ capacity: 5 });
test.use({ storageState: STATE.student });

test.fixme('D1: a student books seats and sees them in My bookings', async ({ page, createEvent }) => {
  // Event with 5 seats. Book 2 on its page. Expect /my-bookings and a list item
  // with the event's title that says "2 seats".
});

test.fixme('D2: cancelling a booking asks first, then gives the seats back', async ({ page, createEvent, organiserApi }) => {
  // Book 3 seats through the UI, then cancel them on My bookings.
  // The app asks with confirm(): handle the dialog (check its message, then accept).
  // Expect the row to disappear, and the API (organiserApi.get) to say booked: 0.
});

test.fixme('D3: asking for more seats than are left shows an error and books nothing', async ({ page, createEvent }) => {
  // Event with 3 seats. Ask for 4. Expect "You can book at most 3 seats.",
  // the same URL, and no POST to /events/:id/bookings.
});

test.fixme('D4: booking the same event twice is refused', async ({ page, createEvent }) => {
  // Book 1 seat, go back to the event page, book again.
  // Expect the alert "You already booked this event" (the week 10 rule, from the API).
});

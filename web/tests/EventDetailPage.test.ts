import { beforeEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory } from "vue-router";
import { makeRouter } from "../src/router";
import App from "../src/App.vue";
import { setAuthToken } from "../src/api/http";
import { useAuthStore } from "../src/stores/auth";
import { apiError, dara, mockFetch, sampleEvents } from "./helpers";

// Week 10: component tests through the whole app (router + Pinia), with a fake API.
// They check what the user sees and what the app sends, not how the component is written.
const gitWorkshop = sampleEvents[1]!; // id 2, 30 seats, 27 booked

// GUESS 1: the booking is sent to POST /events/2/bookings.
// Check the page's API call (or the api e2e tests) and change it here if needed.
const BOOK = "POST /events/2/bookings";

beforeEach(() => {
  localStorage.clear();
  setAuthToken(null);
});

async function openEvent(routes: Record<string, unknown>, { loggedIn = false } = {}) {
  const calls = mockFetch({ "POST /auth/login": { accessToken: "t0k3n", user: dara }, ...routes });
  const pinia = createPinia();
  setActivePinia(pinia);
  if (loggedIn) await useAuthStore().login({ email: dara.email, password: "student-pass" });
  const router = makeRouter(createMemoryHistory());
  router.push(`/events/${gitWorkshop.id}`);
  await router.isReady();
  const w = mount(App, { global: { plugins: [pinia, router] } });
  await flushPromises();
  return { w, router, calls };
}

describe("EventDetailPage", () => {
  it("logged out: shows the seats left and a login link that comes back here", async () => {
    const { w } = await openEvent({ "GET /events/2": gitWorkshop });
    expect(w.find("h1").text()).toBe("Git Workshop");
    expect(w.text()).toContain("3 seats left.");
    const link = w.find("article a");
    expect(link.text()).toBe("Log in to book");
    expect(link.attributes("href")).toBe("/login?redirect=/events/2");
    expect(w.find("form").exists()).toBe(false);
  });

  // B1: the four tests below replace the it.todo lines
  it("a full event shows no form, even when logged in", async () => {
    // Arrange: all 30 seats are booked, and the student is logged in
    const fullEvent = { ...gitWorkshop, booked: 30 };
    const { w } = await openEvent({ "GET /events/2": fullEvent }, { loggedIn: true });

    // Assert what the user sees: no form and no Book button
    expect(w.find("form").exists()).toBe(false);
    const bookButton = w.findAll("button").find((b) => /book/i.test(b.text()));
    expect(bookButton).toBeUndefined();
  });

  it("booking sends only the seats, then shows My bookings", async () => {
    const { w, calls } = await openEvent(
      {
        "GET /events/2": gitWorkshop,
        [BOOK]: { id: 1, seats: 2, eventId: 2, userId: dara.id },
        "GET /bookings": [], // the page we land on after booking
      },
      { loggedIn: true },
    );

    // Act like a user: fill the seats field by its name, then submit the form
    // GUESS 2: the field is named "seats"
    await w.find('input[name="seats"]').setValue(2);
    await w.find("form").trigger("submit");

    // The page is lazy-loaded, so wait until My bookings appears
    await vi.waitFor(() => expect(w.text()).toContain("My bookings"));

    // What the app sent: only { seats }, with the token.
    // mockFetch records { method, path, body, headers }, and body is already parsed
    const post = calls.find((c) => c.method === "POST" && c.path === "/events/2/bookings");
    expect(post).toBeDefined();
    expect(post!.body).toEqual({ seats: 2 }); // no eventId, no userId in the body
    // new Headers(...) makes the check independent of upper/lower case in the name
    expect(new Headers(post!.headers).get("authorization")).toBe("Bearer t0k3n");
  });

  it("shows the API's message when the booking is refused (409), and stays on the page", async () => {
    const { w, router } = await openEvent(
      {
        "GET /events/2": gitWorkshop,
        [BOOK]: apiError(409, "You already booked this event"),
      },
      { loggedIn: true },
    );

    await w.find('input[name="seats"]').setValue(1);
    await w.find("form").trigger("submit");

    // The message from the API is shown in an alert
    await vi.waitFor(() =>
      expect(w.find("[role=alert]").text()).toContain("You already booked this event"),
    );
    // ...and the user is still on the event page, with the form
    expect(router.currentRoute.value.path).toBe("/events/2");
    expect(w.find("form").exists()).toBe(true);
  });

  it("a missing event shows the error with a retry button", async () => {
    const { w } = await openEvent({
      "GET /events/2": apiError(404, "Event not found"),
    });

    // The error is shown to the user, in an alert
    expect(w.find("[role=alert]").text()).toContain("Event not found");
    // GUESS 4: the button text is exactly "Try again"
    const retry = w.findAll("button").find((b) => b.text() === "Try again");
    expect(retry).toBeDefined();
  });
});
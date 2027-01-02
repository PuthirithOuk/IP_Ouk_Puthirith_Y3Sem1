import { createRouter, createWebHistory, type RouterHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";
import EventsPage from "../pages/EventsPage.vue";
import LoginPage from "../pages/LoginPage.vue";
import NewEventPage from "../pages/NewEventPage.vue";
import EventDetailPage from "../pages/EventDetailPage.vue";
import MyBookingsPage from "../pages/MyBookingsPage.vue";
import NotFoundPage from "../pages/NotFoundPage.vue";

declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean;
    organiserOnly?: boolean;
  }
}

export const routes = [
  { path: "/", name: "events", component: EventsPage },
  { path: "/login", name: "login", component: LoginPage },
  { path: "/events/new", name: "event-new", component: NewEventPage, meta: { requiresAuth: true, organiserOnly: true } },
  { path: "/events/:id(\\d+)", name: "event-detail", component: EventDetailPage, props: true },
  { path: "/my-bookings", name: "my-bookings", component: MyBookingsPage, meta: { requiresAuth: true } },
  { path: "/:pathMatch(.*)*", name: "not-found", component: NotFoundPage },
];

export function makeRouter(history: RouterHistory = createWebHistory()) {
  const router = createRouter({ history, routes });

  // This only decides what the browser shows. The API checks the token and the
  // role again on every request: a guard in the browser is not security.
  router.beforeEach(to => {
    const auth = useAuthStore();
    if (to.meta.requiresAuth && !auth.isLoggedIn) {
      return { name: "login", query: { redirect: to.fullPath } };
    }
    if (to.meta.organiserOnly && !auth.isOrganiser) {
      return { name: "events", query: { denied: "1" } };
    }
  });

  return router;
}

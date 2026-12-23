# Week 12 — Explain it

### 1. Compare polling, Server-Sent Events and WebSockets for the live seat count. Which would you pick if you could not install socket.io, and why?

Polling sends repeated HTTP requests (e.g. every 30 seconds), so it is simple but wasteful and stale between requests. Server-Sent Events (SSE) is a one-way stream over plain HTTP where the server pushes updates to the browser, with native `EventSource` auto-reconnect. WebSockets are bidirectional and lowest-latency, but heavier and require a separate socket protocol/server. If I could not install socket.io, I would pick **SSE**: seat counts only travel server → client, so a one-way stream is enough, and it works over the same HTTP/CORS setup with no extra library.

### 2. Data is still changed only with HTTP requests. The socket only announces changes. Give two reasons for this design.

First, HTTP requests carry authentication, validation and the transactional boundary, so there is one source of truth and no dual-write path. Second, database writes need commit/rollback guarantees that a fire-and-forget socket emit cannot give; announcing only committed state means a lost message never corrupts data. The socket is purely a notification channel telling browsers to update their view.

### 3. A forged token connects as anonymous. Which messages does it get, and which can it never get?

A forged token fails `verifyAsync`, so the client stays connected as anonymous and never joins a `user:<id>` room. It receives all `seats` broadcasts (public seat counts for everyone), but it can **never** receive `notification` messages, because those are emitted only to the specific user's room.

### 4. The API runs on two servers behind a load balancer. Dara's booking is handled by server 1, and the organiser's socket is connected to server 2. What goes wrong, and what is the usual fix?

Socket.io rooms live in each server's memory, so when server 1 handles the booking and emits to `user:<id>`, the emit only reaches sockets connected to server 1 — the organiser's socket on server 2 gets nothing. The usual fix is a **shared socket.io adapter** (e.g. `@socket.io/redis-adapter`) so events fan out across all servers via pub/sub, plus sticky sessions if HTTP long-polling is used.

### 5. The server restarts at 10:59 and the 11:00 reminder job never runs. What happens to the reminders? How would a job queue help?

The 11:00 run is lost, and by the 12:00 run the event has passed the 23–24 hour window, so those students never get a reminder. A **job queue** (e.g. BullMQ) persists scheduled jobs outside the API process, retries or recovers missed jobs after a restart, and can deduplicate per event/user so reminders are delivered exactly once.
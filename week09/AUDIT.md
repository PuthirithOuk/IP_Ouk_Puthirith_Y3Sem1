# Week 9 Security Audit

| Problem | Where | Attack | Fix | Test |
|---|---|---|---|---|
| SQL injection | `api/src/events/events.service.ts` | Supply SQL operators in `GET /events?search=` | Use Prisma `contains`/`mode: 'insensitive'` parameters | Search injection and table-preservation e2e tests |
| Mass assignment | `api/src/auth/dto/register.dto.ts`, `auth.service.ts` | POST a `role: "ORGANISER"` during register | Remove role from DTO and never copy client fields into user creation | Register-role e2e test |
| Broken object authorization | `api/src/bookings/bookings.service.ts` | GET or delete another user's booking ID | Compare `booking.userId` with authenticated user ID | Booking IDOR and cancel authorization e2e tests |
| Sensitive response data | `api/src/auth/auth.service.ts` | GET `/auth/me` or use login/register response | Omit `passwordHash` with `toPublicUser` | Password-hash e2e test |
| Stored XSS | `web/src/pages/EventDetailPage.vue` | Store an event description containing `<img onerror=...>` | Render with `{{ }}` and `white-space: pre-line`; remove `v-html` | XSS component test |
| Hardcoded/weak JWT secret | `api/src/auth/jwt-options.ts`, `.env` | Start without a secret or use a guessable secret | Require a secret of at least 32 characters | JWT options unit test |
| Security headers and framework disclosure | `api/src/setup.ts` | Inspect `GET /events` headers | Enable Helmet and remove `X-Powered-By` | Helmet header e2e test |
| Unrestricted cross-origin reads | `api/src/setup.ts` | Send `Origin: https://evil.example` | Enable CORS only for `WEB_ORIGIN` | CORS e2e test |
| Login/register brute force | `api/src/app.module.ts`, `auth.controller.ts` | Send repeated login or register requests | Throttle login and register to 5 requests per minute | Login throttle e2e test |
| Unexpected error disclosure | `api/src/setup.ts` | Force an internal service exception | Use NestJS default handling and do not install a leaking custom exception filter | Plain 500 e2e test |

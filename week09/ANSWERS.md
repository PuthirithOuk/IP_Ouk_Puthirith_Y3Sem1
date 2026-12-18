# Week 9 Answers

## 1. Why does Prisma `contains` stop SQL injection?

Prisma builds a parameterized database query and sends the search text separately from the SQL structure. The hand-written `$queryRawUnsafe` interpolates the text into the SQL string, so database syntax supplied by the attacker can alter the query. A Prisma `contains` filter receives a value such as `"' OR '1'='1"` as a parameter and searches for that literal text.

## 2. Why did `whitelist: true` not stop the role field, and what change stopped it?

`whitelist: true` alone strips properties, but `forbidNonWhitelisted: true` rejects unknown properties instead of silently accepting them. The register DTO was also changed to omit `role`, so a client-supplied role is classified as non-whitelisted and the request returns 400. The service also never accepts a role for user creation.

## 3. Why does an Authorization-header token help prevent CSRF?

Browsers do not automatically attach an `Authorization` header to cross-site requests, and the Vue app reads the token and sets the header explicitly. A malicious site therefore cannot make its request carry the user's token without reading it. If the token is moved to a cookie, the application needs `SameSite`, `Secure`, and `HttpOnly` cookie settings plus a CSRF token or an equivalent origin check.

## 4. What does CORS protect, and what does it not protect?

CORS is a browser read restriction: it prevents a page on an evil origin from reading this application's response unless the server permits that origin. It does not prevent HTTP tools or non-browser clients from sending requests, so authorization and server-side validation remain necessary. The CORS 200 response is evidence that CORS is not a request firewall.

## 5. What happens behind Nginx on the VPS when rate limiting trusts the socket address?

All requests appear to originate from Nginx's loopback address, `127.0.0.1`, so one visitor's attempts can consume the shared limit for every user. Configure Nginx to preserve the client IP in `X-Forwarded-For` or `Forwarded`, and configure NestJS/Throttler to trust and read the real IP only from that trusted proxy.

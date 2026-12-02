# Week 08 Lab Answers

**1. Give one request on the Campus Events API that returns 401 and one that returns 403. What is the difference?**

A request to `GET /auth/me` without an `Authorization` header returns **401 Unauthorized**, because the server does not know who is making the request (the user is not authenticated). A request to `POST /events` while logged in as a student returns **403 Forbidden**, because the server knows exactly who the user is, but they do not have the required `ORGANISER` role to perform that action (the user is not authorized). In short, 401 means "Who are you?", while 403 means "I know who you are, but you can't do this."

**2. The database leaks. Why can the attacker not log in as Dara, even though they have her passwordHash? What would change if we had used SHA-256 without a salt?**

Passwords are hashed using Argon2, which is a one-way cryptographic function designed to be computationally expensive and impossible to reverse. To log in, the server compares the hash of the attacker's guess with the stolen hash, meaning the attacker would have to brute-force the password. If we used SHA-256 without a salt, an attacker could instantly look up the hash in a precomputed "Rainbow Table" to find the password, and two users with the same password would have the exact same hash.

**3. The JWT payload says "role": "STUDENT". A student edits it to ORGANISER and sends it. Which line of code refuses it, and why?**

The line `await this.jwt.verifyAsync<JwtPayload>(token)` in `jwt-auth.guard.ts` refuses the request. JWTs are digitally signed using a secret key; when the student edits the payload, the signature no longer matches the header and payload. `verifyAsync` recalculates the signature, detects the tampering, and throws an error, which the catch block turns into a 401 Unauthorized.

**4. The Vue router guard already hides /events/new from students. Why must the API check the role again?**

The Vue router guard only controls what the browser UI renders; it offers zero actual security because anyone can use browser developer tools, disable JavaScript, or use tools like Postman to send requests directly to the API. The server must always treat the client as untrusted and re-check the JWT and user role on every single request to ensure data is not compromised.

**5. We keep the token in localStorage. What can an XSS attack do with it, and what would an httpOnly cookie change?**

In a Cross-Site Scripting (XSS) attack, malicious JavaScript injected into the page can read `localStorage` and steal the token to impersonate the user. An `httpOnly` cookie prevents JavaScript from reading the token, effectively neutralizing XSS token theft, though it requires the backend to handle CSRF protection to prevent Cross-Site Request Forgery attacks.
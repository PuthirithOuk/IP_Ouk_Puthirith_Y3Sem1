# Week 11 answers

## 1. Why do findMany and count run in one transaction?
It groups the two queries so the page of items and the total are read together. Without it, an event could be added or deleted between them, so the total might not match the list. In PostgreSQL, fully guaranteeing this also needs the RepeatableRead isolation level.

## 2. What would happen to sort=passwordHash without @IsIn?
The value would be passed to Prisma's orderBy. Event has no passwordHash field, so Prisma would throw an error and the client would get a 500 instead of a clear 400. On a model that has this field, sorting by it could leak information.

## 3. Which file type clues can the client fake, and which do we trust?
The client can easily fake the file name and the Content-Type header. Our API checks the first bytes of the file. These can also be imitated, so the check does not prove that the whole file is safe.

## 4. Why not log request bodies or the Authorization header?
They can contain passwords and tokens. Anyone who can read the logs could steal them and use an account.

## 5. What bugs do the 300 ms wait and ignoring old answers prevent?
The wait stops a request being sent on every keystroke, which would overload the server. Ignoring old answers stops a slow response for an earlier search from replacing the results of the newest search.
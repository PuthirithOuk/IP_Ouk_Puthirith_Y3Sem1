# Week 10 Answers

1. Unit tests with a fake PrismaService cannot find bugs in the real SQL schema or migration state, and they cannot find network, database, or transaction integration failures. E2E tests or integration tests against a real test database find those kinds of bugs.

2. The e2e tests use a separate database so they do not modify development or personal data. They reset before every test to make each result independent, and they run one file at a time because all files share that database and concurrent files could reset or use it at the same time.

3. Two double-click requests can both perform “find a booking first” before either insert is committed. A database unique constraint on `(userId, eventId)` makes the competing inserts atomic, so exactly one succeeds and the other receives P2002.

4. Coverage shows which executed lines are exercised, not whether behavior is correct or complete. For example, a service could have 100% line coverage while its `findAll` method always sorts in the wrong direction or omits an expected validation rule.

5. Checking the request and the user-visible result tests the app contract rather than Vue implementation details. It is more robust to future refactoring because the test continues to pass if variables or internal component structure change while the API payload and UI behavior remain correct.

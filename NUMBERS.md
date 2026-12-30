# Week 13 extra: my numbers

Fill in "Before" in Part A, and "After" in Part E.

| What | How | Before | After |
| --- | --- | --- | --- |
| SQL queries for one `GET /books` | `X-Query-Count` header (DevTools, Network, Headers) | 14 | 2 |
| Q1 time, plan | `npm run explain` in `api/` | 2.73 ms, SCAN books | 0.16 ms, SEARCH books USING COVERING INDEX books_genre_title |
| Q2 time, plan | `npm run explain` | 3.09 ms, SCAN books + USE TEMP B-TREE FOR ORDER BY | 0.02 ms, SCAN books USING COVERING INDEX books_title |
| Q3 time, plan | `npm run explain` | 2.98 ms, SCAN books + USE TEMP B-TREE FOR ORDER BY | 0.02 ms, SEARCH books USING COVERING INDEX books_genre_title |
| Q4 time, plan | `npm run explain` | 4.31 ms, SCAN books | 3.30 ms, SCAN books USING COVERING INDEX books_title |
| Bytes of `GET /books?pageSize=50` | `curl` with `Accept-Encoding: gzip` (handout, Part A) | 7861 | 1352 |
| First download: `index-….js` | `npm run build` in `web/` (size and gzip size) | 349.30 kB, gzip 60.14 kB | |
| List page: Performance / Accessibility / Best practices / SEO | Lighthouse, Desktop | 100 / 80 / 100 / 83 | |
| List page: LCP / CLS | Lighthouse, Desktop | 0.5 s / 0.033 | |
| Book page (`/books/1`): the 4 scores | Lighthouse, Desktop | 100 / 90 / 100 / 92 | |

Problems Lighthouse showed on the list page (Part A):

1. Images do not have alt attributes.
2. The genre list (select element) has no label.
3. Text and background colours do not have enough contrast.
4. The html element has no lang attribute.
5. Headings are not in order.
6. The page has no meta description.

Problems that only the keyboard test showed (Part E):

1.
2.
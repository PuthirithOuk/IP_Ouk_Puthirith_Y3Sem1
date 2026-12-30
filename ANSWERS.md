# Week 13 extra: explain it

2 to 4 sentences each.

1. `GET /books` sent 14 queries before B1 and 2 after. What is the N+1 problem? What happens to the number of
   queries when `pageSize` goes from 12 to 50, before and after your fix?

2. Q4 (`title LIKE '%moon%'`) did not get much faster with your indexes. Why not? And why not simply add an
   index on every column?

3. `/genres` has `public, max-age=86400`, `/books` has `no-cache` and `/reservations` has `private, no-store`.
   Explain each choice in one sentence. What could go wrong if `/reservations` had `max-age=86400`?

4. In the starter, Lighthouse did not complain about the search box (D4), and it never noticed the card that
   only worked with a mouse (D6). Why can a tool miss these? Name one more check that only a person can do.

5. Why does a single-page app need code to move the focus after a click on a link (D10), when a normal
   website with one HTML file per page does not?

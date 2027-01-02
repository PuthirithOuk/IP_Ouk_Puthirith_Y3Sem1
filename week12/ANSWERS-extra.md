# Week 12 Extra Practice: Answers

## 1. Why 202 Accepted and not 201 Created?
202 promises that the server has accepted the request and will process it, but the work is not finished and success is not guaranteed. If the request waited for printing, the user would be stuck waiting (about 16 seconds for 20 pages, longer with retries). A proxy might also cut a long request, and the user might send the same job again.

## 2. Why load the list after the stream is open? Why compare version?
If the list were loaded first, any change made between the load and the stream connecting would be lost, because the stream does not replay old messages. Loading after connecting closes that gap, but the list response and a stream message can arrive in either order. Comparing `version` stops an older copy from overwriting a newer one.

## 3. Why are SSE enough here? When would you switch to WebSockets?
Only the server has news to send, and the browser can create or cancel jobs with normal HTTP requests. SSE is plain HTTP and EventSource reconnects automatically. I would switch to WebSockets if the browser needed to send frequent messages on the same connection, for example a live chat with typing indicators.

## 4. Why exponential backoff?
A failing service often needs time to recover, so retrying at once will probably fail again and use up all the attempts. If a mail server is down and 200 jobs retry immediately, they flood it and may stop it from recovering. Longer waits reduce that load, and adding a random delay (jitter) also stops the jobs from retrying at the same moment.

## 5. The API restarts while 3 jobs are waiting. What happens?
The three jobs are lost because they are only stored in the API's memory. A queue such as BullMQ stores jobs in Redis, so they can survive an API restart and be picked up by a worker afterwards, as long as Redis keeps its data. It also provides retries and backoff, and lets workers run separately from the API.
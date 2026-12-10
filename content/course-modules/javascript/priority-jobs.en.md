Write the class `JobQueue(limit)`:

- `add(fn, priority = 0)` puts an async function in the queue and returns a promise of its result. At most `limit` run at once;
- when a place becomes free, the job with the **highest** priority starts; with equal priorities, the one added earlier;
- `pause()` and `resume()`: while paused, new jobs don't start (those running finish);
- `idle()` returns a promise that is fulfilled when nothing is running or waiting.

## Expected output

```text
start first
start bad
start high
start high-2
start low
idle, bad job
still paused
start paused
paused
peak 2 left 0
```

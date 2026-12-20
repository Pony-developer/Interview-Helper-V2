Count page views per page in **tumbling event-time windows**, with a watermark that tolerates some lateness. Write `countViews(events, size, lateness)` that returns the output lines.

Process the events in the order they arrive:

1. The event's window starts at `Math.floor(ts / size) * size` and ends at `start + size` (end excluded).
2. If the window has already ended according to the watermark (`start + size <= watermark`), the event is **late**: output `late, dropped: <page> at <ts>` and skip it.
3. Otherwise count it in its window (create the window if needed), then raise the watermark to `max(watermark, ts − lateness)`. The watermark starts at `-Infinity`.
4. Emit (and close) every open window whose end is `<= watermark`, in order of window start.

When the events run out, emit all still-open windows in order of start, then output `dropped: <number of late events>`.

An emitted window is printed as `[<start>-<end>) <page>=<count> …`, pages sorted by count (highest first), then by name.

## Expected output

```text
[0-60) home=3 cart=2
late, dropped: home at 50
[60-120) cart=1 home=1 search=1
[120-180) home=1 search=1
[180-240) home=1
dropped: 1
```

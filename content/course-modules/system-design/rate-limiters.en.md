Implement two rate limiters. Each returns an object with `allow(t)`, where `t` is the request time in seconds (requests arrive in non-decreasing order); it returns `true` if the request is allowed.

**`createTokenBucket(capacity, refillPerSecond)`**

- The bucket starts full (`capacity` tokens) at time 0.
- On each request, first add `(t − last) × refillPerSecond` tokens (never more than `capacity`), where `last` is the time of the previous request (0 at the start); then set `last = t`.
- If there is at least one token, take one and allow the request; otherwise reject it.

**`createSlidingWindow(limit, windowSeconds)`**

- Keep a log of the times of **allowed** requests.
- On each request, drop the entries that are `<= t − windowSeconds`. If fewer than `limit` remain, record `t` and allow; otherwise reject.

The program prints `+` for every allowed and `-` for every rejected request. Notice how the token bucket allows a steady trickle after the burst, while the sliding window allows nothing more until the window has passed.

## Expected output

```text
token-bucket   +++++--++-+++++-++ allowed 14
sliding-window +++++------+++++-+ allowed 11
```

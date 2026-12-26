You're processing an archive, and the provider allows so many requests and so many tokens per minute. Write a brake that waits exactly as long as needed. The idea is called a **token bucket**: the bucket is refilled evenly, and each request takes out its share.

`Bucket(per_minute, clock)`:

- `level()`: how many units there are now. It starts full, is refilled by `per_minute` units a minute and never holds more than that;
- `wait_for(units)`: how many seconds until there are that many, or `0.0`;
- `take(units)`: takes them; the level may become negative. A negative number of units puts them back.

`Limiter` has two buckets, `requests` and `tokens`:

- `acquire(estimate)` waits with `clock.sleep` until there's enough in **both**, once, and takes 1 request and `estimate` tokens. If `estimate` is larger than the whole bucket, raise `ValueError("20000 tokens will never fit into 12000 a minute")`;
- `settle(estimate, actual)`: before the request you can only guess how long the answer will be. Now return the difference or take more;
- `pause(seconds)`: the server answered 429 with `retry-after`. No request starts before this time passes.

Call `level()` as rarely or as often as you like: the result must depend only on the time. The checks use a made-up clock, so nothing really waits.

## Expected output

```text
full at the start, 60 units take: 0.0 | when it's empty, 1 and 30 units take: 1.0 30.0
after 15 s: 15.0 | after an hour: 60.0
short requests hit the limit of requests: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 10.0, 20.0, 30.0]
long ones hit the limit of tokens: [0.0, 0.0, 15.0, 40.0, 65.0]
less was used, 6000 came back: 8000.0
more was used, now it's a debt: -6000.0
the next one waits: 35.0
after a 429 with retry-after 20: 55.0
ValueError: 20000 tokens will never fit into 12000 a minute
```

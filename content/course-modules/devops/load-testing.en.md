"Will the site withstand Black Friday?" A guess is expensive. A **load test** answers with numbers.

## Kinds of tests

```text
 load      ▁▃▅▅▅▅▃▁   the expected load: do we meet the goals?
 stress    ▁▂▃▄▅▆▇█   more and more: where does it break?
 spike     ▁▁█▁▁▁▁▁   a sudden jump: does it recover?
 soak      ▁▄▄▄▄▄▄▄   hours and days: are there memory leaks?
```

## A test in k6

```js
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "2m", target: 100 },   // warm-up to 100 users
    { duration: "5m", target: 100 },   // hold
    { duration: "1m", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<500"],  // 95 % faster than 500 ms
    http_req_failed: ["rate<0.01"],    // fewer than 1 % errors
  },
};

export default function () {
  const res = http.get("https://staging.example.com/api/products");
  check(res, { "status 200": (r) => r.status === 200 });
  sleep(1);
}
```

If a **threshold** is broken, k6 ends with an error, and the pipeline turns red. That's a quality gate for performance.

## Little's law

How many requests are being processed at once?

```text
 concurrency = requests per second × seconds per request
 200 requests/s × 0.5 s = 100 at once
```

So a pool of 50 connections isn't enough: there'll be a queue. From it you can estimate the needed number of copies: if one withstands 25 at once, you need 4, plus a reserve.

## Honest results

- The test runs from **another machine**, or it measures itself.
- The data is similar to production's: a table with 100 rows is always fast.
- Look at **p95 and p99**, not the average.
- Record what the **servers** were doing: CPU, connections, queue. Otherwise you'll know *that* it's slow, but not *why*.
- Change **one thing at a time** and repeat.

## What usually runs out first

1. Database connections.
2. A slow query without an index: unnoticeable with one user.
3. CPU limits (throttling).
4. The limits of someone else's API. **In Dataverse**: 6,000 requests per 5 minutes per user, then the answer is `429`, and you must wait as long as `Retry-After` says.
5. Threads or the event loop blocked by synchronous code.

> Never load-test production without warning, and never someone else's system: for them it's an attack.

## Capacity planning

Measure the limit of one copy → know the growth → add a reserve of 30–50 % → check before a peak. Remember that autoscaling takes minutes, and a spike seconds: before a sale scale up **in advance**.

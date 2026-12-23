Three widgets on a page need the same user and send three equal requests. Write `dedupe(fetcher)`, which returns a function with the same signature (one argument, the key):

- while a request for a key is running, other calls with this key get **the same promise**;
- different keys don't affect each other;
- once the request settles, the next call sends a new one: this is not a cache;
- after a failure everyone who waited gets the error, and the next call tries again.

**What the interviewer looks at:** you have to store the **promise**, not the result, and clean up in both cases.

Expected output:

```text
calls: 2 same: true other: 2
calls after it settled: 3
Not found, Not found calls: 4
a failure is not remembered: 5
```

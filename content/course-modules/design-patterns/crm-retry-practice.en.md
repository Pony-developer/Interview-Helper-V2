Write a **retry policy** for a client that creates records in Dataverse, as the lecture describes.

The program simulates the service: `ScriptedCreate` follows a script of results (`ok`, `throttled 5`, `timeout`, `invalid`) and prints each call. `FakeDelay` prints each wait and adds it up instead of sleeping, so the program runs instantly. Don't change them or `Main`.

Implement **`RetryPolicy.Execute<T>(operation)`**:

- run `operation()` and return its result;
- on **`ThrottledException`**: wait exactly `e.RetryAfter` (the server's own timing), then try again;
- on **`TransientException`**: wait **2^(n−1) seconds**, where *n* is the number of the attempt that just failed (1 s after the first, 2 s after the second, 4 s after the third), then try again;
- make at most **`maxAttempts`** attempts in total; if the last one fails, let its exception reach the caller unchanged, without waiting;
- **any other exception** (a business error) goes to the caller at once, with no retry.

Call `delay.Wait(...)` for the waits; never `Thread.Sleep`.

Expected output (the policy is created with `maxAttempts = 4`):

```text
Works the first time:
  call 1: ok
  result: account created (waited 0s)
Throttled once:
  call 1: throttled 5
  wait 5s
  call 2: ok
  result: account created (waited 5s)
Two timeouts:
  call 1: timeout
  wait 1s
  call 2: timeout
  wait 2s
  call 3: ok
  result: account created (waited 3s)
Throttled, then a timeout:
  call 1: throttled 20
  wait 20s
  call 2: timeout
  wait 2s
  call 3: ok
  result: account created (waited 22s)
The service is down:
  call 1: timeout
  wait 1s
  call 2: timeout
  wait 2s
  call 3: timeout
  wait 4s
  call 4: timeout
  failed: TransientException: The request timed out (waited 7s)
A business error:
  call 1: invalid
  failed: InvalidOperationException: Account name is required (waited 0s)
```

In "Throttled, then a timeout", the timeout comes on the **second** attempt, so the backoff is 2 s, not 1 s. In "The service is down", the fifth step of the script (`ok`) is never reached: four attempts is the limit, and there's no pointless wait after the last one.

`IDelay` is the reason this can be tested at all: the policy gets its clock from outside (dependency injection), so the test sees every wait without spending 30 real seconds.

Hint: a `for (int attempt = 1; ; attempt++)` loop with `try { return operation(); }` and two `catch` blocks. An **exception filter**, `catch (ThrottledException e) when (attempt < maxAttempts)`, lets the last failure pass through untouched.

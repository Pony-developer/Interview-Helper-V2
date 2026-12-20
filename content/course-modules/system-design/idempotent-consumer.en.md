The payments consumer receives messages **at least once**: some arrive twice, some fail and must be retried. Write `createConsumer(maxAttempts)` returning `consume(msg)`, `balances()` and `deadLetters()`.

`consume(msg)` calls the given `handle(msg, attempt, balances)` (attempts are numbered from 1) and returns one log line:

- if a message with the same `id` was already applied: `<id> duplicate, skipped` (don't call `handle`);
- if the message `id` is already in the dead-letter list: `<id> already in DLQ, skipped`;
- otherwise try up to `maxAttempts` times; `handle` throws on a failed attempt. On success return `<id> applied`, or `<id> applied after <n> attempts` if it took more than one;
- if every attempt fails, add the `id` to the dead-letter list and return `<id> failed <maxAttempts> times, sent to DLQ`.

`balances()` returns the balances object `handle` updates; `deadLetters()` returns the list of dead-lettered ids in order.

## Expected output

```text
m1 applied
m2 applied
m1 duplicate, skipped
m3 applied after 3 attempts
m4 failed 3 times, sent to DLQ
m2 duplicate, skipped
m5 applied
m4 already in DLQ, skipped
balances: {"A":70,"B":70}
dead letters: m4
```

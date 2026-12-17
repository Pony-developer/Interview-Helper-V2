A pricing service needs logging, caching and retries, without cluttering its methods. The class is already decorated; write the decorators (standard TypeScript 5 decorators, the `(value, context)` kind):

- `@service(name)`: a class decorator factory. It stores the class in `registry` under `name` and prints `registered <ClassName> as "<name>"`;
- `@log`: prints `→ <method>(<args joined with ", ">)` before the call and `← <method> = <result>` after it;
- `@memoize`: caches results by the JSON of the arguments, **per instance** (a `WeakMap` keyed by `this` works well), so a second `price("PRO", 2)` doesn't run the method again;
- `@retry(times)`: for async methods. On a failure it prints `<method>: <error message>, retry <n> of <times>` and tries again; after `times` retries it rethrows the last error.

Notice the order on `price`: `@log` is above `@memoize`, so the log appears on every call, but `calls` only grows when the cache misses.

## Expected output

```text
registered PricingService as "pricing"
→ price(PRO, 2)
← price = 200
200
→ price(PRO, 2)
← price = 200
200
→ price(STD, 3)
← price = 120
120 2
→ price(PRO, 2)
← price = 200
1
sync: timeout, retry 1 of 2
sync: timeout, retry 2 of 2
synced
sync: timeout, retry 1 of 2
sync: timeout, retry 2 of 2
gave up: timeout 2
[ 'pricing' ]
```

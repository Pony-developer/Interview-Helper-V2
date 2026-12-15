An Azure Function receives Dataverse webhooks about accounts and contacts and queues them for the ERP. The registration sends a secret in the `x-contoso-key` header. Write `handle(request, { secret, now, seen })`, which returns the response line. `request` is `{ headers, body }`; `body` is the event; `seen` is a `Set` shared between calls. Check in this order:

1. Find the header **case-insensitively** (`X-Contoso-Key` counts). Missing: `401 missing key`.
2. Compare it with `secret` in **constant time**: write `safeEqual(a, b)` that always looks at every character of the longer string and doesn't stop at the first difference. Different: `401 wrong key`.
3. `age = now - Date.parse(body.OperationCreatedOn)`. If it isn't a number, older than 5 minutes, or more than 1 minute in the future: `400 stale event`.
4. Allowed messages: `Create` and `Update` on `account` and `contact`. Anything else: `400 unexpected message <MessageName> <PrimaryEntityName>`.
5. `Depth` over 2 (a plug-in loop): `200 ignored: depth <Depth>`.
6. The same `CorrelationId` + `PrimaryEntityId` + `MessageName` already in `seen`: `200 duplicate ignored`. Otherwise add it.
7. `202 queued <MessageName> <PrimaryEntityName> <PrimaryEntityId>`.

## Expected output

```text
202 queued Update account 5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6
200 duplicate ignored
401 missing key
401 wrong key
202 queued Create account 5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6
400 stale event
400 stale event
400 unexpected message Update systemuser
400 unexpected message Delete account
200 ignored: depth 3
400 stale event
```

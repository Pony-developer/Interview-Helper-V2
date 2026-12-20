In an interview you sketch only a few endpoints, but the details you mention (pagination, idempotency, versioning, errors) show that you've built and operated real APIs.

## Resources and naming

- Nouns, plural, hierarchical where ownership is real: `/users/42/addresses`, `/orders/9001/items`.
- Methods carry the verb: `POST /orders`, not `POST /createOrder`. For actions that aren't CRUD, a sub-resource reads well: `POST /orders/9001/cancellation`.
- Use stable, opaque IDs (not auto-increment numbers that leak volume and invite enumeration).
- Filter, sort and select with query parameters: `GET /orders?status=open&sort=-createdAt&fields=id,total`.

## Status codes that matter

| Code | Meaning |
| --- | --- |
| 200 / 201 / 204 | OK / Created (with `Location`) / No Content |
| 202 | Accepted: work continues asynchronously; return a status URL |
| 400 / 422 | bad request / validation failed |
| 401 / 403 | not authenticated / not allowed |
| 404 / 409 | not found / conflict (version mismatch, duplicate) |
| 429 | too many requests (with `Retry-After`) |
| 500 / 503 | server error / unavailable, retry later |

Return a consistent error body, e.g. RFC 9457 problem details: `{ "type", "title", "status", "detail", "errors": [...] }`.

## Pagination

| Style | How | Pros | Cons |
| --- | --- | --- | --- |
| Offset | `?offset=40&limit=20` | simple, jump to any page | slow on deep pages (the database skips rows), duplicates or gaps when data changes |
| Cursor / keyset | `?after=<cursor>&limit=20` | stable, uses an index, fast at any depth | no random jump; cursor must encode a unique sort key |

A cursor encodes the position of the last item, e.g. `(createdAt, id)` of the last row. The next query is `WHERE (created_at, id) < (:ts, :id) ORDER BY created_at DESC, id DESC LIMIT 20`, which an index on `(created_at, id)` answers directly. Always add a unique tiebreaker (`id`) so equal timestamps don't lose or repeat items. Encode the cursor opaquely (e.g. base64) so clients don't depend on its format.

## Idempotency

Networks fail after the server has done the work but before the client sees the response. Clients retry, so APIs must make retries safe.

- `GET`, `PUT`, `DELETE` are idempotent by definition: repeating them has the same effect.
- `POST` isn't. Make it idempotent with an **idempotency key**: the client generates a unique key per logical operation and sends it in a header. The server stores `key → result` (with a TTL, e.g. 24 hours) and on a repeat returns the stored result instead of acting again. Store the key in the **same transaction** as the effect, or guard it with a unique constraint, so that two concurrent retries can't both win.

## Concurrency control

Two clients edit the same resource. Use **optimistic concurrency**: return an `ETag` (a version), require `If-Match` on updates, and answer `412 Precondition Failed` (or `409`) when the version changed. The client reloads and retries.

## Versioning and evolution

- Prefer **additive changes**: new optional fields and endpoints don't break clients. Clients must ignore unknown fields.
- When you must break: a version in the path (`/v2/orders`) is the most visible; a header or media type is cleaner but less discoverable.
- Deprecate with a timeline (`Deprecation` and `Sunset` headers), monitor who still calls the old version.

## Long-running operations

If work takes more than a few seconds (a video transcode, a report), don't hold the request: return `202 Accepted` with `Location: /jobs/77`; the client polls the job or receives a webhook when it's done.

## Rate limits and quotas

Publish limits per client (`X-RateLimit-Limit`, `-Remaining`, `-Reset` or the standard `RateLimit` headers) and return `429` with `Retry-After`. The rate-limiting algorithms are covered in the resilience module.

## Security basics

- Authenticate with OAuth 2.0 / OpenID Connect tokens or API keys for server clients; always over TLS.
- Authorise **every** request on the server, per object ("can user 42 read order 9001?"); missing object-level checks are the most common API vulnerability.
- Validate input, limit payload sizes, never put secrets or personal data in URLs (they end up in logs).

## An interview-sized example

```text
POST /v1/payments
  Idempotency-Key: 7f3c...
  { "orderId": "ord_9001", "amount": 4999, "currency": "EUR" }
  -> 201 { "id": "pay_12", "status": "pending" }

GET /v1/orders?customer=cus_42&after=eyJ0cyI6...&limit=20
  -> 200 { "items": [...], "next": "eyJ0cyI6..." }
```

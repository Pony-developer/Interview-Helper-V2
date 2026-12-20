A ticket booking system (concerts, flights, cinemas, hotels) sells a fixed, contested inventory. The core challenges: **never sell the same seat twice**, survive massive spikes when popular events go on sale, and give users a fair, responsive experience while they decide and pay.

## 1. Requirements

**Functional**: browse events and seat maps; select seats; hold them for a few minutes while paying; confirm the booking after payment; release seats if payment fails or the hold expires; cancellations and refunds.

**Non-functional**: **no double booking** (strong consistency on seat state); seat maps can be slightly stale; huge spikes (1 M users for 50 k seats in the first minute); fairness; payment integration with idempotency.

## 2. Estimates

- Normal day: modest traffic. On-sale of a hot event: 1 M concurrent users, 100 k+ seat-map requests/s, thousands of hold attempts/s concentrated on a single event's inventory: a classic **hot partition**.

## 3. API

```text
GET  /v1/events/{id}/seats                   → seat map with availability (cached, a few seconds stale)
POST /v1/holds  { eventId, seatIds[] }       → 201 { holdId, expiresAt } | 409 seats unavailable
POST /v1/bookings { holdId, paymentToken }   (Idempotency-Key) → 201 { bookingId }
DELETE /v1/holds/{holdId}
```

## 4. Data and the consistency core

```text
seats:    (event_id, seat_id) PK | status: AVAILABLE | HELD | BOOKED | hold_id | held_until | booking_id | version
holds:    hold_id | user_id | event_id | seat_ids | expires_at | status
bookings: booking_id | user_id | event_id | seat_ids | payment_id | status
```

Seat state lives in a strongly consistent store (a relational database partitioned by `event_id`). Taking a hold is an **atomic, all-or-nothing conditional update**:

```sql
UPDATE seats
SET status = 'HELD', hold_id = :hold, held_until = now() + interval '10 minutes'
WHERE event_id = :event AND seat_id = ANY(:seats)
  AND (status = 'AVAILABLE' OR (status = 'HELD' AND held_until < now()));
-- if the number of updated rows != number of requested seats → roll back, 409
```

- Expired holds are treated as available by the condition itself, so correctness doesn't depend on a cleanup job (a job still releases them for display).
- Confirmation after payment: `UPDATE … SET status = 'BOOKED' WHERE hold_id = :hold AND held_until > now()`; if the hold expired meanwhile, refund or try to re-hold.
- Alternatives: `SELECT … FOR UPDATE` within a short transaction; a Redis-based hold with `SET NX PX` per seat plus a durable confirmation in the database; a unique constraint on `(event_id, seat_id)` in a bookings table as the last line of defence.

You'll implement holds with expiry in the practice.

## 5. Handling the on-sale spike

- **Virtual waiting room**: users enter a queue (at the CDN edge or a lightweight queue service) and are admitted at the rate the booking system can sustain; they get a position and ETA. Fair (first come, first served or randomised at opening) and protects the core.
- **Cache seat maps** aggressively (seconds) at the edge; the authoritative check happens on hold.
- **Partition per event / section** to spread load; for general admission (no seat numbers), use counters partitioned into buckets (e.g. 100 sub-counters per event) to avoid a single hot row.
- **Bot protection**: rate limits per account/IP/device, CAPTCHA or attestation at the queue, purchase limits per user.
- Pre-scale capacity before known on-sales; load-test the hold path.

## 6. Payment integration

The hold gives the user time to pay. The booking request carries an idempotency key; the payment service charges once; a saga confirms the seats or, if the hold expired or the confirmation fails, refunds the payment. Webhooks from the PSP are handled idempotently; reconciliation catches leftovers.

## 7. Wrap up

The essential idea: a small, strongly consistent core (seat state transitions done atomically in the database) surrounded by caches, queues and edge protection that keep the spike away from it. Metrics: hold success rate, hold-to-booking conversion, waiting-room throughput, oversell incidents (must be zero), payment-to-confirmation latency.

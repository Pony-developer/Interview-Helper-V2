Implement seat holds for a concert. `createVenue(seats)` returns `hold`, `confirm` and `available`. Time `now` is passed in seconds.

A seat is **free** at time `now` if it isn't booked and isn't covered by an unconfirmed hold with `expiresAt > now`.

- `hold(user, wanted, now, ttl)`: **all or nothing**. If some wanted seat isn't free, return `rejected <user>: <seat> not available` for the first such seat (in the order of `wanted`) and hold nothing. Otherwise create a hold with the next id (`h1`, `h2`, … counting only successful holds) that expires at `now + ttl`, and return `<id>: <seats joined with ,> held for <user> until <expiresAt>`.
- `confirm(holdId, now)`, checked in this order:
  - unknown id → `<id>: unknown hold`;
  - already confirmed → `<id>: already confirmed`;
  - `expiresAt <= now` → `<id>: expired` (its seats are free again);
  - otherwise mark the seats booked and return `<id>: booked <seats> for <user>`.
- `available(now)`: the free seats in venue order.

Expiry needs no cleanup job: a hold simply stops counting once its time has passed.

## Expected output

```text
h1: A1,A2 held for ann until 300
rejected bob: A2 not available
h2: A3 held for bob until 320
h1: booked A1,A2 for ann
h2: expired
h3: A3,B1 held for cid until 701
rejected dan: A1 not available
h1: already confirmed
h9: unknown hold
available at 500: B2
available at 800: A3 B1 B2
```

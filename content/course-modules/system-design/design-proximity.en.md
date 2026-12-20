Ride hailing combines two problems: **proximity search** over moving objects (drivers) and **matching** with strong consistency (one driver, one trip). The same ideas power food delivery and "find nearby" features.

## 1. Requirements

**Functional**: riders request a ride from A to B and see an ETA and price; nearby available drivers get offers; a driver accepts; both see each other's live location; trip lifecycle (requested → matched → picked up → completed → paid); ratings.

**Non-functional**: matching within seconds; location updates near real time; a driver must never be assigned two trips; highly available in each city; trip and payment data durable.

## 2. Estimates

- 5 M active drivers at peak, each sending a GPS update every 4 s → **1.25 M location writes/s**.
- 1 M ride requests/hour at peak ≈ 300 requests/s, each needing a nearby search.
- Location history for analytics: 1.25 M × 100 bytes ≈ 125 MB/s → ~10 TB/day (to a log/warehouse, not the hot store).

## 3. High-level design

```text
Driver app ─(WebSocket/UDP-ish stream)─► Location gateway ─► Location service (in-memory geo index, sharded by city/cell)
                                                         └─► Kafka (location history, ETA models, analytics)
Rider app ─► API ─► Trip service (trip state machine, DB) ─► Matching service ─► Location service: nearby available drivers
                                                              └─► Offer to driver (push) ─► accept/timeout
Pricing / ETA service (maps, traffic, surge per H3 cell) ; Payment service ; Notification service
```

## 4. The location service

- **Hot state in memory**: `driver → (lat, lng, status, updatedAt)` and a geo index `cell → set of available drivers` (geohash precision 6, H3 resolution 8–9, or a quadtree).
- On each update: write the position; if the cell changed, move the driver between cell sets. Expire drivers with no update for ~30 s (TTL).
- **Sharding**: by city/region (most queries stay within a city); big cities split by cell ranges. Each shard replicated for availability; losing location state is tolerable (drivers resend within seconds).
- Redis `GEOADD`/`GEOSEARCH` is a fine starting point; at very high write rates, custom in-memory services.

## 5. Nearby search and ETA

1. Compute the rider's cell and its neighbours (ring of cells), collect available drivers.
2. Expand the ring if too few results.
3. Rank by **ETA** (road network routing with live traffic), not straight-line distance: a driver across a river may be "close" but 15 minutes away. Use a fast approximation for many candidates, precise routing for the top few.

## 6. Matching and consistency

- The trip service creates a trip in `REQUESTED` state (durable, idempotent by request ID).
- The matching service picks the best candidate and **atomically reserves** the driver: a conditional update `status: AVAILABLE → OFFERED(trip)` (in the location shard owner, or a lock with a lease). If two matchers race, only one succeeds.
- Offer sent to the driver with a timeout (e.g. 15 s). Accept → trip `MATCHED`, driver `ON_TRIP`. Decline/timeout → release the driver, try the next candidate.
- Batch matching (collect requests for ~2 s and solve an assignment across many riders and drivers) improves global efficiency in dense areas.

## 7. During the trip

- Both apps keep a live connection; the driver's location is forwarded to the rider (via the trip's channel in a pub/sub layer).
- Trip state machine persisted in a database (strong consistency, transactions); events published via outbox for billing, receipts, analytics.
- Price computed at request (quoted fare) and finalised at completion; payment charged with an idempotency key.

## 8. Reliability

- Cell- or city-based isolation: a problem in one city's shard doesn't affect others.
- Clients handle reconnects and resend state; the server is the source of truth for trip state.
- Degraded modes: if ETA service is slow, rank by distance; if pricing is down, use cached surge multipliers.

## 9. Wrap up

Key trade-offs: in-memory ephemeral location state (fast, rebuildable) versus durable trip state (consistent); geohash/H3 cells for fast candidate retrieval plus routing for accurate ranking; atomic reservation to prevent double assignment. Metrics: match time, acceptance rate, location update lag, ETA accuracy.

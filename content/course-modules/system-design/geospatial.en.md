"Find restaurants within 2 km", "match the rider with the nearest driver", "show friends nearby": location queries can't use an ordinary index on latitude and longitude efficiently, because "nearby" is a two-dimensional range. Geospatial indexes map 2D space into something a database can index.

## Why a naive approach fails

`WHERE lat BETWEEN … AND lng BETWEEN …` with two separate B-tree indexes finds all places in a latitude band and all in a longitude band, then intersects two huge sets. For 200 million places that's far too slow. We need an index where points close in space are close in the index.

## Geohash

Recursively split the world into a grid, alternating longitude and latitude bits, and encode the result in base32:

- Each character adds 5 bits (more precision). Approximate cell sizes: length 4 ≈ 39 × 20 km, 5 ≈ 4.9 × 4.9 km, 6 ≈ 1.2 × 0.6 km, 7 ≈ 153 × 153 m.
- Places sharing a **prefix** are in the same cell, so a proximity search becomes a **prefix (range) query** on an ordinary string index: `WHERE geohash LIKE 'u33dc%'`.
- **Edge problem**: two points 10 m apart can sit on either side of a cell boundary with completely different hashes. Always query the user's cell **and its 8 neighbours**, then filter by the exact distance (haversine).
- Choose precision from the search radius: the cell should be at least as large as the radius.
- Simple to store anywhere (Redis `GEOADD`/`GEOSEARCH` uses geohash-encoded sorted sets).

## Quadtree

A tree where each node covers a rectangle and splits into four children when it holds more than N points (say 100).

- Adapts to density: Manhattan gets tiny cells, the ocean one huge cell.
- Search: descend to the leaf containing the user, then expand to neighbouring leaves until enough results.
- Usually built **in memory** on location servers (rebuilt at startup or updated incrementally). 200 M places × (id + coordinates ≈ 24 bytes) + tree overhead fits in a few tens of GB, so it can be replicated or sharded by region.
- Updates of moving objects are costlier than with geohash.

## Google S2 and Uber H3

- **S2** projects the sphere onto a cube and uses a Hilbert curve, giving hierarchical cells with 64-bit IDs; good coverage of arbitrary regions (used by Google Maps, many databases).
- **H3** uses hexagons at 16 resolutions. Hexagons have uniform neighbour distances, which suits ride-hailing analytics (supply/demand per cell, surge pricing).

## Other options

- **R-trees** (PostGIS, spatial indexes in SQL Server/MySQL): index bounding boxes; great for polygons (delivery zones, geofences) and general GIS queries.
- **Database support**: PostGIS `ST_DWithin`, MongoDB `2dsphere`, Elasticsearch `geo_point`/`geo_shape`, Redis geo commands.

## Static versus moving objects

| | Static places (restaurants, shops) | Moving objects (drivers, couriers) |
| --- | --- | --- |
| Update rate | rare | every few seconds, hundreds of thousands of writes per second |
| Storage | database + geo index, heavily cached | in-memory store (Redis geo, in-memory grid), TTL on stale positions |
| Index | geohash, quadtree, PostGIS | geohash/H3 cell → set of driver IDs, updated on each ping |
| Persistence | durable | mostly ephemeral; history to a log/warehouse for analytics |

For moving objects, the update path dominates: a driver sends a location every 4 s; with 1 M active drivers, that's 250 k writes/s. Keep the current location in memory, sharded by region or cell, and only move the driver between cell sets when the cell changes.

## Interview template

"Places are stored in PostgreSQL with a geohash column (precision 6) indexed; the search service computes the user's geohash and its 8 neighbours, fetches candidates with prefix queries (cached in Redis per cell), filters by haversine distance and ranks by distance and rating. If the radius has too few results, it drops one precision level and repeats."

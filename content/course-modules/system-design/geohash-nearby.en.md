Find places near the user with **geohashes**.

**`geohash(lat, lng, precision)`**: start with the ranges `[-90, 90]` for latitude and `[-180, 180]` for longitude. Produce bits one at a time, alternating: the 1st, 3rd, 5th… bits refine **longitude**, the 2nd, 4th… refine **latitude**. For each bit, take the midpoint of the current range: if the coordinate is `>=` the midpoint, write `1` and keep the upper half; otherwise write `0` and keep the lower half. Every 5 bits form one character of the alphabet `0123456789bcdefghjkmnpqrstuvwxyz`. Stop after `precision` characters.

**`searchCells(lat, lng, precision)`**: the user's cell and its 8 neighbours. A cell at this precision is `360 / 2^ceil(5p/2)` degrees wide and `180 / 2^floor(5p/2)` degrees tall; encode the 9 points `(lat + dy × height, lng + dx × width)` for `dx, dy ∈ {−1, 0, 1}`. Return the distinct hashes, sorted.

**`nearby(places, me, radius, precision)`**: keep places whose `hash` (precision 6, already computed) is in one of the search cells, compute the great-circle distance with the haversine formula (Earth radius 6,371,000 m), round it with `Math.round`, keep those within `radius` metres and sort by distance. Return `{ name, distance }`.

## Expected output

```text
precision 5: u8vxn
precision 6: u8vxn8
precision 7: u8vxn85
cells: u8vwyr u8vwyx u8vwyz u8vxn2 u8vxn3 u8vxn8 u8vxn9 u8vxnb u8vxnc
Cafe Aurora 131 m
Book Corner 202 m
Night Bakery 762 m
```

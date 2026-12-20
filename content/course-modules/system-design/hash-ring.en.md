The cache cluster uses modulo hashing, and every time a node is added most keys move and the database is flooded with misses. Replace `createRing(vnodes)` with a **consistent hash ring with virtual nodes**. Use the `hash(text)` function given at the top.

- `addNode(name)` places `vnodes` points on the ring for the node, at positions `hash(name + "#" + i)` for `i` from `0` to `vnodes − 1`. Keep all points sorted by position.
- `removeNode(name)` removes all points of the node.
- `lookup(key)` returns the node of the first point whose position is **greater than or equal to** `hash(key)`; if there's none, wrap around to the first point of the ring. Use binary search.

The program places 2,000 keys on three nodes, adds a fourth, then removes one. With a ring, adding a node moves only the keys that go to the new node, and removing a node moves only that node's keys.

## Expected output

```text
3 nodes: cache-a=752 cache-b=624 cache-c=624
add cache-d: moved 473 keys, all to cache-d: true
4 nodes: cache-a=584 cache-b=462 cache-c=481 cache-d=473
remove cache-b: moved 462 keys, all from cache-b: true
3 nodes: cache-a=754 cache-c=655 cache-d=591
```

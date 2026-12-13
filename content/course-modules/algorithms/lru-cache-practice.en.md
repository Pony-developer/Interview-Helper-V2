Finish `LruCache`: a cache of at most `capacity` entries with **O(1)** `Get` and `Put`.

It already has the two structures from the lecture:

- `order`: a `LinkedList` of key–value pairs, most recently used at the **front**;
- `nodes`: a `Dictionary` from key to its `LinkedListNode`.

Write:

- `Get(key)`: if the key is missing, return `null`. Otherwise move its node to the front (`order.Remove(node)`, then `order.AddFirst(node)`) and return the value.
- `Put(key, value)`: if the key exists, remove its old node from both structures. Otherwise, if the cache is full, print `evict <key>` for the **last** node of `order` and remove it from both structures. Then add the new pair at the front (`AddFirst` returns the node) and store the node in `nodes`.

## Expected output

```text
3,2,1
one 1,3,2
evict 2
4,1,3
null three 3,4,1
ONE 1,3,4
evict 4
evict 3
6,5,1
```

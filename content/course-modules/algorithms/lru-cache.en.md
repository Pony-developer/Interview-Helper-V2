"Design an LRU cache" is one of the most frequent interview tasks, because it combines two structures and tests whether you know the cost of each operation.

## The task

A cache holds at most `capacity` entries. `Get(key)` returns the value or "not found"; `Put(key, value)` inserts or updates. When the cache is full, `Put` evicts the **least recently used** entry: the one that nobody has read or written for the longest time. Both operations must be **O(1)**.

## Why one structure is not enough

| Structure | Find by key | Know the least recent | Move to "most recent" |
| --- | --- | --- | --- |
| `Dictionary` | O(1) | no order | – |
| `List` in order of use | O(n) | O(1) (the end) | O(n) (remove from the middle) |
| doubly linked list in order of use | O(n) | O(1) | O(1) *if you hold the node* |

The trick: a **dictionary from key to list node**. The dictionary finds the node in O(1); the doubly linked list moves it to the front or removes it in O(1).

```text
nodes:  { 1 → ●, 2 → ●, 3 → ● }
order:  front [3] <-> [1] <-> [2] back
         most recent         least recent (evicted next)
```

## The operations

- **Get(key):** look up the node. If missing, return null. Otherwise move the node to the front (remove + `AddFirst`, both O(1)) and return its value.
- **Put(key, value):**
  - if the key exists, remove its old node;
  - else if the cache is full, take `order.Last`, remove it from the list **and from the dictionary** (that's why the node stores its key, not only the value);
  - add a new node at the front and store it in the dictionary.

## In .NET

```csharp
private readonly LinkedList<KeyValuePair<int, string>> order = new LinkedList<KeyValuePair<int, string>>();
private readonly Dictionary<int, LinkedListNode<KeyValuePair<int, string>>> nodes = ...;

LinkedListNode<KeyValuePair<int, string>> node;
if (nodes.TryGetValue(key, out node))
{
    order.Remove(node);     // O(1)
    order.AddFirst(node);   // O(1)
}
```

`LinkedList<T>.Remove(node)` is O(1) because the list is doubly linked: the node knows its neighbours.

## Follow-up questions an interviewer may ask

- **Thread safety:** wrap both structures in one `lock`; two separate concurrent collections can't keep each other consistent.
- **LFU** (least *frequently* used): a dictionary from key to node plus a dictionary from frequency to a linked list of nodes, and the current minimum frequency.
- **Expiry by time (TTL):** store the expiry time in the node and check it on `Get`; a background sweep or a priority queue by expiry removes stale entries.
- **In real code:** `Microsoft.Extensions.Caching.Memory.MemoryCache` with a `SizeLimit`, rather than your own class. Know the difference: every entry must then set its `Size`, and it isn't a strict LRU. When there's no room, the new entry isn't stored, and a background compaction removes expired entries first, then the low-priority and least recently used ones.

You'll build the cache in the practice of this module.

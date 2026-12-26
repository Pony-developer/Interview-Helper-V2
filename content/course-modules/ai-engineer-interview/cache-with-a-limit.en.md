A task that's given very often: write an LRU cache. Here it's in a version close to work, a cache for a model's answers which has a limit of size and a term of storage.

`Cache(size, ttl, clock)`; `clock()` returns seconds.

- `cache.put(key, value)`: writes a value; the key becomes the most recently used, and its term is counted from this moment. If there are more than `size` entries, remove the outdated ones first, and only if that isn't enough, the one that **hasn't been used** for the longest.
- `cache.get(key, default=None)`: the value, or `default` if there's no key or its term has passed (`ttl` seconds or more have passed since the writing). Reading makes the key the most recently used, but doesn't extend the term. An outdated entry is removed.
- `len(cache)`: how many entries are stored now, outdated ones included.
- `cache.hits`, `cache.misses`: the counters of successful and unsuccessful `get`.

`get` and `put` in an ordinary case should work in O(1): use `OrderedDict` or a dictionary with your own order.

`cached(cache)`: a decorator with parameters. The key is built from the arguments, so that `ask("a", model="big")` and `ask("a", model="small")` are different, and the order of the named arguments doesn't matter. The result `None` is cached as well. An exception isn't cached. The name of the function is preserved.

The follow-up question which will certainly be asked: "And what if two threads use it at the same time?" Think about how you'd answer.

## Expected output

```text
read: 1 None none
b has gone: 1 None 3 2
rewritten a stays: 10 None 4
the term: None 1 | hits and misses: 5 5
the outdated goes first: [None, 2, 3, 4]
small/long: a | small/long: a | big/short: a | calls: 2
None None | calls: 3 | ask
error: empty question | calls: 4
error: empty question | calls: 5
a minute later: 6
many: 1000 59382
```

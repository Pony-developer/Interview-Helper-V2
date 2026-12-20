Build a miniature LSM-tree key-value store. `createStore(memtableLimit)` returns an object with these methods:

- `put(key, value)` and `remove(key)` write into the **memtable** (an in-memory map). `remove` writes a **tombstone** instead of deleting. After a write, if the memtable holds `memtableLimit` keys, **flush** it: turn it into an SSTable (an array of `[key, value]` pairs sorted by key), put it in front of the list of SSTables (newest first) and start an empty memtable.
- `get(key)` looks in the memtable, then in the SSTables from newest to oldest (binary search inside each, since they're sorted). The first match wins. Return the value, or `null` if the key is missing or its newest entry is a tombstone.
- `describe()` returns `memtable: <entries> | sstables: [<entries>] [<entries>] …`, newest SSTable first. Entries are `key=value` in key order, separated by spaces; a tombstone is shown as `(tombstone)`.
- `compact()` merges all SSTables into one: for each key keep the value from the newest SSTable, drop keys whose newest value is a tombstone, sort by key. The memtable isn't touched.

## Expected output

```text
apple=10 banana=null cherry=3 date=4 elder=5 fig=null
memtable: elder=5 | sstables: [apple=10 banana=(tombstone) date=4] [apple=1 banana=2 cherry=3]
memtable: elder=5 | sstables: [apple=10 cherry=3 date=4]
apple=10 banana=null cherry=3 date=4 elder=5 fig=null
```

Three services exchange messages. Track causality with **vector clocks**.

Write `simulate(processes, events)`. `processes` is the list of process names (`["A", "B", "C"]`), which gives the order of the entries in every vector. Every process starts with a vector of zeros. Process the events in order:

- `local`: increment the process's own entry;
- `send`: increment its own entry, then remember a copy of the vector as the timestamp of message `msg`;
- `recv`: set each entry to the maximum of the process's vector and the timestamp of message `msg`, then increment its own entry.

Return an object that maps each event `id` to a copy of the process's vector **after** that event.

Write `compare(a, b)` for two vectors: `"equal"` if all entries are equal; `"before"` if every entry of `a` is ≤ the one in `b`; `"after"` if every entry of `a` is ≥; otherwise `"concurrent"`.

## Expected output

```text
e1 A local [1,0,0]
e2 A send m1 [2,0,0]
e3 B local [0,1,0]
e4 B recv m1 [2,2,0]
e5 B send m2 [2,3,0]
e6 C local [0,0,1]
e7 C recv m2 [2,3,2]
e8 A local [3,0,0]
e1 vs e7: before
e7 vs e2: after
e3 vs e2: concurrent
e8 vs e7: concurrent
e6 vs e4: concurrent
e4 vs e4: equal
```

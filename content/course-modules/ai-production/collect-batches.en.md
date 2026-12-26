A server with a model collects requests into batches. Write a simulation and find the settings with which clients wait no longer than promised, and the graphics card works as little as possible.

All the times are in milliseconds. `arrivals` is a sorted list of the moments when requests arrive. Processing a batch of `n` requests takes `BASE + PER_ONE * n`.

`simulate(arrivals, size, wait)` returns a list of batches `Batch(start, end, requests)`, where `requests` are the indexes. The rules:

- there's one server, and it processes one batch at a time;
- a batch begins when the server is free **and** either `size` requests have gathered, or the oldest one in the queue has been waiting for at least `wait`;
- the batch takes the first requests of the queue, `size` at most. Those which arrived at the very moment of the start get into it as well.

It's convenient to count in this way: `free` is when the server becomes free, `first` is the arrival of the oldest one, `full` is the arrival of the last one needed for a full batch (if there are enough requests). Then the start is `max(free, min(first + wait, full))`.

`delays(arrivals, batches)` returns a list of how long each request waited from its arrival to the end of its batch, in the order of the requests.

`percentile(values, p)` is the element with the number `ceil(p * n) - 1` of the sorted list.

`summary(arrivals, size, wait)` returns a dictionary: `p50`, `p95`, `batch` (the average size of a batch, 1 decimal place), `busy` (the share of the time from the first arrival to the end of the last batch during which the server was working, 2 decimal places).

`choose(arrivals, options, limit)` receives pairs `(size, wait)` and returns the one with the smallest total **working time** of the server among those with `p95 <= limit`. If equal, the one with the smaller `p95`, and then the earlier one in the list. None fit: `None`.

## Expected output

```text
one by one: [(0, 42, [0]), (42, 84, [1]), (100, 142, [2])] -> [42, 74, 42]
the batch is full: [(6, 52, [0, 1, 2]), (150, 192, [3])] -> [52, 47, 46, 142]
the waiting is over: [(20, 64, [0, 1]), (80, 122, [2])] -> [64, 59, 62]
the server is busy: [(2, 48, [0, 1, 2]), (48, 94, [3, 4, 5]), (94, 136, [6])] -> [48, 47, 46, 91, 90, 89, 130]
at the very moment: [(20, 64, [0, 1]), (64, 106, [2])] -> [64, 44, 85]
requests: 400 over 3814 ms
up to  1, wait   0: {'p50': 6518, 'p95': 12349, 'batch': 1.0, 'busy': 1.0}
up to  4, wait  10: {'p50': 557, 'p95': 1003, 'batch': 4.0, 'busy': 1.0}
up to  8, wait   0: {'p50': 79, 'p95': 101, 'batch': 5.2, 'busy': 1.0}
up to  8, wait  20: {'p50': 79, 'p95': 101, 'batch': 5.3, 'busy': 0.99}
up to 16, wait  50: {'p50': 78, 'p95': 106, 'batch': 6.8, 'busy': 0.82}
up to 32, wait 150: {'p50': 156, 'p95': 222, 'batch': 16.7, 'busy': 0.45}
up to 64, wait 400: {'p50': 334, 'p95': 523, 'batch': 40.0, 'busy': 0.28}
p95 up to 60: None
p95 up to 102: (8, 20)
p95 up to 150: (16, 50)
p95 up to 300: (32, 150)
p95 up to 1000: (64, 400)
```

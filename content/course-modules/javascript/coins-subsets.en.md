Two tasks:

- `minCoins(coins, sum)`: the smallest number of coins that make up the sum, or `-1`. A coin may be used many times. Beware: taking the largest coin each time doesn't always work;
- `subsets(items)`: all the subsets. Order: first without the first element, then with it, recursively: `[1, 2]` → `[], [2], [1], [1, 2]`.

## Expected output

```text
3 2 -1 0
26
[ [], [ 2 ], [ 1 ], [ 1, 2 ] ]
,c,b,bc,a,ac,ab,abc
```

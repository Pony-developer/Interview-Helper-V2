Write a gate that compares a candidate with the current version by the same cases and decides: release, stop or ask a person.

`old` and `new` are dictionaries: the `id` of a case → `Result(passed, cost, seconds)`. `critical` is a set of `id`.

`compare(old, new)` returns a pair of sorted lists: `fixed` (it was wrong, now it's right) and `broken` (the other way round). Only the cases that are in both are compared.

`chance(fixed, broken)` for two **numbers** returns the probability of getting `broken` or more breakages out of `fixed + broken` changes if a change to the better and to the worse were equally likely: the sum of `comb(n, k) / 2**n` for `k` from `broken` to `n`. For `n == 0` it's 1.

`confirm(broken, rerun, times=2)`: `rerun(id)` launches the case with the new version again and returns `True` or `False`. A case remains broken if, together with the first failure, there are **more failures than half** of all the launches. Return the list of those that remained.

`p95(values)` is the element with the number `ceil(0.95 * n) - 1` of the sorted list.

`gate(old, new, critical, rerun)` returns `(decision, reasons)`:

1. cases that are in `old` but not in `new`: `not run: a3, a7`;
2. having confirmed the broken ones, critical ones among them: `critical broken: a1`;
3. if `chance(…) < 0.05` (the fixed ones and the confirmed broken ones): `worse: 9 broken, 1 fixed`;
4. the average price has grown by more than 20%: `costs 35% more`;
5. the p95 of the time has grown by more than 20%: `slower by 50%`.

The first three give `stop`, the last two `ask` (if there are none of the first three), and without reasons it's `release`. Collect **all** the reasons in this order. The price and the time are counted for the cases that are in both.

## Expected output

```text
compare: (['a3'], ['a2'])
chance: [1.0, 0.031, 1.0, 0.011, 0.588]
confirmed: ['a2', 'a3', 'a4'] | launches: 8
p95: 5 19 95
better: release []
a little worse: release []
money: stop ['critical broken: a5']
money, but it was shaky: release []
much worse: stop ['critical broken: a6', 'worse: 6 broken, 0 fixed']
disappeared: stop ['not run: a15, a16']
dearer and slower: ask ['costs 35% more', 'slower by 50%']
everything at once: stop ['not run: a6', 'critical broken: a5', 'costs 50% more']
one slow case isn't a trend: ('release', [])
```

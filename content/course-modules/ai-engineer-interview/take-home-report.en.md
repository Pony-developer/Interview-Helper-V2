The part of a take-home task that most people skip: an honest comparison of two versions.

The results are in a file where each line is JSON: `{"id": …, "category": …, "a": true, "b": false}`: whether versions `a` and `b` answered right.

`load(lines)`: returns a pair `(cases, problems)`. Empty lines are skipped. A line is a problem if it isn't JSON, isn't an object, lacks one of the four fields, `a` or `b` isn't `true`/`false`, or this `id` has already been. A problem is a string `"line <number>: <reason>"`, where numbers are counted from 1 and the reasons are: `"not JSON"`, `"not an object"`, `"no <field>"` (the first one missing in the order `id, category, a, b`), `"<field> isn't true or false"`, `"repeated id <id>"`. They're checked in this order.

`score(cases)`: a dictionary: a category → `{"n": …, "a": …, "b": …}`, where `a` and `b` are shares with 2 decimal places; by the alphabet, and at the end `"total"` for all.

`sign_test(cases)`: a triple `(better, worse, p)`: in how many cases only `b` is right, only `a` is right, and a two-sided p-value of the sign test: with `n = better + worse` it's `2 * sum(comb(n, i) for i in range(min(better, worse) + 1)) / 2**n`, 1 at most, 3 decimal places; if there are no differences, it's 1.0.

`conclusion(cases)`: `"B is better"` or `"A is better"` if `p < 0.05`, otherwise `"not enough evidence"`. If it isn't `"A is better"` and in some category with at least 5 cases `b` is worse than `a` by 0.2 or more, also add `", but B is worse in: <categories separated by a comma and a space>"`.

`report(lines)`: a text in Markdown exactly like the one in the expected result: a heading, a table, a sentence about the differences, the conclusion, and a list of the skipped lines, if there are any.

## Expected output

```text
cases: [1, 6]
line 3: not JSON
line 4: not an object
line 5: no category
line 6: a isn't true or false
line 7: repeated id 1
line 8: b isn't true or false
small: (1, 0, 1.0) -> not enough evidence
large: (30, 11, 0.004) -> B is better, but B is worse in: allergens
worse: (2, 14, 0.004) -> A is better
the same: (0, 0, 1.0) -> not enough evidence
# Comparison of A and B

| category | cases | A | B |
|---|---|---|---|
| allergens | 10 | 90% | 50% |
| menu | 55 | 76% | 89% |
| price | 90 | 71% | 90% |
| rare | 2 | 100% | 50% |
| total | 157 | 75% | 87% |

Corrected by B: 30, spoiled by B: 11 (p = 0.004).

**Conclusion:** B is better, but B is worse in: allergens.

Skipped lines: 2
- line 158: not JSON
- line 159: not an object
# Comparison of A and B

| category | cases | A | B |
|---|---|---|---|
| menu | 11 | 82% | 91% |
| price | 9 | 89% | 89% |
| total | 20 | 85% | 90% |

Corrected by B: 1, spoiled by B: 0 (p = 1.0).

**Conclusion:** not enough evidence.
```

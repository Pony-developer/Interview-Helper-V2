Somebody suggests a new version of a prompt. Decide with numbers whether to take it.

**Checks.** Each function returns a function `text -> bool`:

- `equals("refund")`: the same text, regardless of case and spaces around it;
- `at_most(3)`: no more than three words;
- `has_all("1042", "monday")`: contains all the parts, in any case;
- `json_with("order")`: a JSON **object** with all the keys. Anything else is `False`, not an exception.

**`grade(ask, prompt, cases, runs)`** calls `ask(prompt, case.text)` `runs` times for each case and returns the share of answers that passed **all** its checks.

**`chance(fixed, broken)`** is the sign test. If the versions are equally good, each changed case is a coin toss. With `n = fixed + broken`, return `2 · (C(n, 0) + … + C(n, min(fixed, broken))) / 2ⁿ`, but no more than 1.

**`compare(old, new, limit)`** makes a `Report` from two results. If the cases differ, raise `ValueError("the versions were tested on different cases")`. The verdict is the first that fits:

1. the mean hasn't grown: `keep the old one`;
2. `chance` is greater than `limit`: `not enough data`;
3. something broke: `better, but look at the broken cases`;
4. otherwise: `take the new one`.

Look at `v1 -> v3` in the output: compared with the old version it's an improvement, but the last rule, added "just in case", broke a case that `v2` had handled.

## Expected output

```text
[True, True, False] [True, False] [True, False] [True, False, False, False]
chance: [1.0, 0.062, 0.125, 1.0, 1.0]
v1 -> v2: 25% -> 100%, fixed 9, broken [], chance 0.004: take the new one
v2 -> v3: 100% -> 92%, fixed 0, broken ['I want a refund'], chance 1.000: keep the old one
v1 -> v3: 25% -> 92%, fixed 9, broken ['I want a refund'], chance 0.021: better, but look at the broken cases
v2 -> v2: 100% -> 100%, fixed 0, broken [], chance 1.000: keep the old one
a shaky answer: {'shaky': 0.75}
one case fixed: not enough data
ValueError: the versions were tested on different cases
```

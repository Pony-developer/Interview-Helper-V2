## Groups

Parentheses capture a part of the match. A name makes the code readable:

```js
const re = /(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/;
const { year, month } = "Date: 2026-05-01".match(re).groups;
console.log(year, month); // 2026 05
console.log("2026-05-01".replace(re, "$<day>.$<month>.$<year>")); // 01.05.2026
```

`(?:...)` groups without capturing. `a|b` means "or". `\1` or `\k<name>` refers back to a group: `/(["']).*?\1/` finds text in matching quotes.

## Lookaround: check without taking

| Pattern | Meaning |
| --- | --- |
| `x(?=y)` | x only if followed by y |
| `x(?!y)` | x only if not followed by y |
| `(?<=y)x` | x only if preceded by y |
| `(?<!y)x` | x only if not preceded by y |

```js
console.log("tea 40 UAH, 2 cups".match(/\d+(?= UAH)/)[0]); // 40
console.log("1234567".replace(/\B(?=(\d{3})+$)/g, " "));   // 1 234 567
```

## Which method to call

| Need | Call |
| --- | --- |
| yes or no | `re.test(str)` |
| the first match with groups | `str.match(re)` (no `g`) |
| all matches as strings | `str.match(re)` with `g` |
| all matches with groups | `str.matchAll(re)` |
| replace | `str.replace(re, text or function)` |
| split | `str.split(re)` |

```js
const prices = { tea: 40, bun: 25 };
const text = "tea and bun".replace(/\w+/g, (w) => prices[w] ?? w);
console.log(text); // 40 and 25
```

## Three traps

1. A regex with `g` **remembers its position** in `lastIndex`, so `re.test(s)` twice in a row can give `true`, then `false`. Don't reuse it with `test`.
2. Escape user input before `new RegExp(input)`: `.` or `(` in it would change the pattern. New engines have `RegExp.escape`.
3. **Catastrophic backtracking**: nested quantifiers such as `/^(\w+\s?)*$/` can hang the page on a long string that almost matches. On a server this is an attack called ReDoS.

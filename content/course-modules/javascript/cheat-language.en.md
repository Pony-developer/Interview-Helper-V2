Keep this page open while you solve tasks. Everything here is explained in detail in the modules.

## Arrays

| I want | I write |
| --- | --- |
| the last element | `a.at(-1)` |
| a copy | `[...a]` |
| unique values | `[...new Set(a)]` |
| a sum | `a.reduce((s, x) => s + x, 0)` |
| the largest | `Math.max(...a)` |
| numbers from 0 to n − 1 | `Array.from({ length: n }, (_, i) => i)` |
| sort numbers | `a.toSorted((x, y) => x - y)` |
| sort by a field | `a.toSorted((x, y) => x.name.localeCompare(y.name))` |
| remove a value | `a.filter((x) => x !== value)` |
| insert at position i | `a.toSpliced(i, 0, x)` |
| group | `Object.groupBy(a, (x) => x.type)` |
| flatten | `a.flat(Infinity)` |

## Objects

| I want | I write |
| --- | --- |
| a shallow copy | `{ ...o }` |
| a deep copy | `structuredClone(o)` |
| without one field | `const { secret, ...rest } = o` |
| does it have a key | `Object.hasOwn(o, "key")` |
| walk | `for (const [k, v] of Object.entries(o))` |
| change all the values | `Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]))` |
| safe access | `o?.a?.b ?? "default"` |
| is it empty | `Object.keys(o).length === 0` |

## Strings

| I want | I write |
| --- | --- |
| capitalise | `s[0].toUpperCase() + s.slice(1)` |
| reverse | `[...s].reverse().join("")` |
| pad with zeros | `String(n).padStart(2, "0")` |
| count occurrences | `s.split("a").length - 1` |
| split into words | `s.trim().split(/\s+/)` |

## Conversions and checks

| I want | I write |
| --- | --- |
| a string → a number | `Number(s)`, `parseInt(s, 10)` |
| two decimals | `n.toFixed(2)` (a string!) |
| is it `NaN` | `Number.isNaN(x)` |
| is it an array | `Array.isArray(x)` |
| neither `null` nor `undefined` | `x != null` |
| a random integer | `Math.floor(Math.random() * n)` |

```js
// three lines that save the most time
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
const sample = (list) => list[Math.floor(Math.random() * list.length)];
```

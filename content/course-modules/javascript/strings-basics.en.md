Strings are **immutable** sequences of characters. Single and double quotes are equal; backticks add two powers: several lines and `${expression}`.

```js
const item = "tea";
const price = 40;
console.log(`Two cups of ${item}: ${price * 2}`); // Two cups of tea: 80
```

## Reading characters

```js
const s = "JavaScript";
console.log(s.length);   // 10
console.log(s[0]);       // J
console.log(s.at(-1));   // t: negative indexes count from the end
console.log(s[99]);      // undefined
```

## The methods worth remembering

| Goal | Method | Example → result |
| --- | --- | --- |
| Find | `includes`, `startsWith`, `endsWith`, `indexOf` | `"abc".indexOf("c")` → `2`, `-1` if absent |
| Cut | `slice(from, to)` | `"abcdef".slice(1, -1)` → `"bcde"` |
| Replace | `replace` (first), `replaceAll` | `"a-a".replaceAll("a", "b")` → `"b-b"` |
| Trim | `trim`, `trimStart`, `trimEnd` | `" x ".trim()` → `"x"` |
| Case | `toUpperCase`, `toLowerCase` | |
| Pad | `padStart`, `padEnd` | `"7".padStart(3, "0")` → `"007"` |
| Repeat | `repeat` | `"ab".repeat(2)` → `"abab"` |
| Split | `split` → array, `join` back | `"a,b".split(",")` → `["a", "b"]` |

Prefer `slice` to `substring` and `substr`: it has the most predictable rules, and negative numbers count from the end.

## Chaining

Each method returns a new string, so calls can be chained:

```js
const title = "  the QUICK fox ";
const neat = title.trim().toLowerCase().split(" ")
  .map((w) => w[0].toUpperCase() + w.slice(1))
  .join(" ");
console.log(neat); // The Quick Fox
```

## Building long strings

Don't glue thousands of pieces with `+=` if you can collect them in an array and call `join`. Engines optimise `+=` well, so this is mostly about readability.

A **regular expression** describes what a piece of text looks like.

```js
const re = /\d+/;                       // one or more digits
console.log(re.test("room 42"));        // true
console.log("room 42".match(/\d+/)[0]); // 42
console.log("a1b22".replace(/\d+/g, "#")); // a#b#
```

## Characters

| Pattern | Matches |
| --- | --- |
| `\d` `\w` `\s` | a digit, a Latin letter/digit/underscore, whitespace |
| `\D` `\W` `\S` | anything else |
| `.` | any character except a line break |
| `[abc]`, `[a-z]` | one of the listed |
| `[^abc]` | any except the listed |
| `\p{L}` (with the `u` flag) | a letter of any alphabet |

Important for us: `\w` and `[а-я]` don't cover Ukrainian properly (`і`, `ї`, `є`, `ґ` are outside `а-я`). Use `\p{L}` with `u`.

## How many

| Pattern | Times |
| --- | --- |
| `?` | 0 or 1 |
| `*` | 0 or more |
| `+` | 1 or more |
| `{3}`, `{2,4}`, `{2,}` | exactly 3, from 2 to 4, at least 2 |

## Where

`^` is the start of the string, `$` the end, `\b` a word boundary. To check the **whole** string, use both anchors: `/^\d{4}$/` accepts `"2026"` but not `"year 2026"`.

## Flags

`g` all matches, `i` ignore case, `m` (`^` and `$` for each line), `s` (the dot also matches line breaks), `u` Unicode, `y` sticky.

## Greedy and lazy

Quantifiers take **as much as possible**. Add `?` to take as little as possible:

```js
const html = "<b>one</b><b>two</b>";
console.log(html.match(/<b>.*<\/b>/)[0]);   // <b>one</b><b>two</b>
console.log(html.match(/<b>.*?<\/b>/)[0]);  // <b>one</b>
```

Even better is to forbid the extra characters: `/<b>[^<]*<\/b>/`. And don't parse real HTML with regular expressions: there is `DOMParser` for that.

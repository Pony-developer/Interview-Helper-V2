A large part of real work is text: names from forms, CSV from accounting, addresses, logs. Here are the tools that solve most of it, and the traps that break it.

## Normalise first, compare later

People type the same thing in different ways. Bring the text to one form before you compare or store it:

```js
const normalize = (s) => s
  .normalize("NFC")          // one way to write "й"
  .trim()
  .replace(/\s+/g, " ")      // any whitespace → one space
  .toLowerCase();
console.log(normalize("  Іван \t Франко ") === normalize("іван франко")); // true
```

Keep the original too: a user wants to see their name as they typed it.

## Split with care

`"a,b".split(",")` breaks on `"Kyiv, Ukraine",5` in CSV, where a comma sits inside quotes. Real formats have quoting and escaping, so for them you need a small state machine (you will write one) or a library.

## Validation: strict enough, not more

A "perfect" e-mail regex runs for pages and still rejects valid addresses. A practical check is `something@something.something`, and the real check is a confirmation letter. The same goes for names: don't forbid apostrophes and hyphens: `Мар'яна`, `Анна-Марія`, `O'Neil`.

## Phone numbers

Store them in one format (E.164: `+380671234567`), and show them however you like. Before parsing, remove everything except digits and the leading `+`.

## Building text

| Task | Tool |
| --- | --- |
| A list with "and" | `Intl.ListFormat` |
| Columns of a table | `padEnd` / `padStart` |
| Long text to lines | your own word wrap |
| Highlight a match | split by a regex with a group |
| A URL part | `encodeURIComponent` |

```js
const highlight = (text, word) => text
  .split(new RegExp(`(${RegExp.escape?.(word) ?? word})`, "gi"))
  .map((part, i) => (i % 2 ? `[${part}]` : part))
  .join("");
console.log(highlight("Tea and TEA", "tea")); // [Tea] and [TEA]
```

A group in the regex makes `split` keep the separators: they land at the odd positions.

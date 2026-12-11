## Emphasis and importance

| Tag | Meaning | Example |
| --- | --- | --- |
| `<strong>` | important, urgent | `<strong>Don't</strong> touch` |
| `<em>` | stress that changes the meaning | `I <em>didn't</em> say that` |
| `<b>` | attracts attention, no importance | a product's name in a review |
| `<i>` | another voice: a term, a foreign word, a ship's name | `<i lang="la">Homo sapiens</i>` |
| `<mark>` | relevant right now | a found word in search results |
| `<small>` | small print | © 2026, terms |
| `<u>` | a special note, e.g. a typo | better not: it looks like a link |

If you need bold only for beauty, it's CSS.

## Changes

`<del>` was removed, `<ins>` was added, `<s>` is no longer true:

```html
<p>Price: <s>$199</s> $149</p>
<p>The meeting is on <del>Monday</del> <ins>Tuesday</ins>.</p>
```

## Science

`H<sub>2</sub>O` gives H₂O, and `E = mc<sup>2</sup>` gives E = mc².

## Facts for machines

```html
<time datetime="2026-12-24T19:00">Christmas Eve, 7 pm</time>
<abbr title="World Health Organization">WHO</abbr>
<data value="12345">Tent Nova</data>
```

A person reads the text, a program reads the attribute. `datetime` formats: `2026-12-24`, `19:00`, `2026-12-24T19:00+02:00`, `PT2H30M` (a duration of 2.5 hours).

## The neutral ones

`<span>` (inline) and `<div>` (block) mean nothing. They're hooks for CSS and JavaScript, for when there's no suitable tag.

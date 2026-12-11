"Block" and "inline" is a simplification. The standard divides elements into categories, and for each one it says what may be inside. You don't have to know it by heart, but this table explains 90% of validator errors:

| Category | What's in it | Examples |
| --- | --- | --- |
| **flow** | almost everything in `body` | `div`, `p`, `ul`, `table`, and all phrasing |
| **phrasing** | text and what's inside a line | `span`, `a`, `strong`, `img`, `input`, `button` |
| **heading** | headings | `h1`–`h6`, `hgroup` |
| **sectioning** | sections | `article`, `section`, `nav`, `aside` |
| **interactive** | what's pressed | `a[href]`, `button`, `input`, `select`, `details` |
| **embedded** | from outside | `img`, `video`, `iframe`, `svg` |
| **metadata** | about the page | `title`, `meta`, `link`, `script` |

## The main rules

| Element | May contain |
| --- | --- |
| `p`, `h1`–`h6`, `span`, `strong`, `label` | only phrasing |
| `button` | phrasing, nothing interactive |
| `a` | **whatever its parent may**, nothing interactive |
| `ul`, `ol` | only `li` |
| `dl` | `dt`, `dd`, `div` |
| `table` | `caption`, `colgroup`, `thead`, `tbody`, `tfoot`, `tr` |
| `summary` | phrasing or one heading |
| `figure`, `div`, `section`, `li`, `td` | flow |

## A transparent model

`a`, `ins`, `del`, `map` and `video` are "transparent": they inherit the rules of the parent. So `<div><a><h2>` is right, and `<p><a><h2>` isn't: a `p` can't contain `h2`, with or without a link.

## Why it matters

The browser closes `<p>` before any block, so CSS and JavaScript see a different tree. React and Angular stumble at it (a *hydration error*). And a button inside a link works unpredictably: what exactly has been pressed?

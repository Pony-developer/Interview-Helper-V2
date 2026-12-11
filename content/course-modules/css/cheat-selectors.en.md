| Selector | Finds |
| --- | --- |
| `a b` / `a > b` | inside / a direct child |
| `a + b` / `a ~ b` | the next sibling / all later ones |
| `[x]` `[x="v"]` `[x^="v"]` `[x$="v"]` `[x*="v"]` | attribute: present, equals, starts, ends, contains |
| `:first-child` `:last-child` `:only-child` | by place |
| `:nth-child(odd)` `(3n)` `(-n+3)` `(n+4)` | odd, every third, first three, from the fourth |
| `:nth-of-type()` | by place among the same tags |
| `:not()` `:is()` `:where()` `:has()` | not, any, any with no weight, contains |
| `:hover` `:focus-visible` `:focus-within` `:active` | states |
| `:checked` `:disabled` `:required` `:user-invalid` `:placeholder-shown` | forms |
| `:root` `:empty` `:target` | html, empty, the `#anchor` in the address |
| `::before` `::after` `::marker` `::placeholder` `::selection` `::backdrop` | parts |

## Specificity

| | ids | classes | tags |
| --- | --- | --- | --- |
| `#id` | 1 | | |
| `.class` `[attr]` `:hover` | | 1 | |
| `tag` `::before` | | | 1 |
| `*` `:where()` `>` `+` `~` | 0 | 0 | 0 |

Who wins: `!important` → `style=""` → outside layers → a later layer → specificity → order.

## At-rules

`@media`, `@container`, `@supports`, `@layer`, `@keyframes`, `@font-face`, `@property`, `@import`, `@scope`, `@starting-style`, `@page`.

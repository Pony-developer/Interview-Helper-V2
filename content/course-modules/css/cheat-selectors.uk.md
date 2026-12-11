| Селектор | Знаходить |
| --- | --- |
| `a b` / `a > b` | усередині / пряма дитина |
| `a + b` / `a ~ b` | наступний сусід / усі пізніші |
| `[x]` `[x="v"]` `[x^="v"]` `[x$="v"]` `[x*="v"]` | атрибут: є, дорівнює, починається, закінчується, містить |
| `:first-child` `:last-child` `:only-child` | за місцем |
| `:nth-child(odd)` `(3n)` `(-n+3)` `(n+4)` | непарні, кожен третій, перші три, від четвертого |
| `:nth-of-type()` | за місцем серед таких самих тегів |
| `:not()` `:is()` `:where()` `:has()` | не, будь-який, будь-який без ваги, містить |
| `:hover` `:focus-visible` `:focus-within` `:active` | стани |
| `:checked` `:disabled` `:required` `:user-invalid` `:placeholder-shown` | форми |
| `:root` `:empty` `:target` | html, порожній, `#якір` з адреси |
| `::before` `::after` `::marker` `::placeholder` `::selection` `::backdrop` | частини |

## Специфічність

| | id | класи | теги |
| --- | --- | --- | --- |
| `#id` | 1 | | |
| `.class` `[attr]` `:hover` | | 1 | |
| `tag` `::before` | | | 1 |
| `*` `:where()` `>` `+` `~` | 0 | 0 | 0 |

Хто перемагає: `!important` → `style=""` → поза шарами → пізніший шар → специфічність → порядок.

## Правила з @

`@media`, `@container`, `@supports`, `@layer`, `@keyframes`, `@font-face`, `@property`, `@import`, `@scope`, `@starting-style`, `@page`.

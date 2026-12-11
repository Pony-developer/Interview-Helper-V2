Short recipes that replace extra classes and JavaScript.

**All but the last one**

```css
li:not(:last-child) { border-bottom: 1px solid silver; }
```

**The first three; everything from the fourth; from the second to the fifth**

```css
li:nth-child(-n + 3) { color: teal; }
li:nth-child(n + 4) { color: gray; }
li:nth-child(n + 2):nth-child(-n + 5) { background: lavender; }
```

**The third among those with a class.** Ordinary `:nth-child` counts everybody; the new `of` counts only the ones you need:

```css
:nth-child(3 of .active) { font-weight: bold; }
```

**By quantity**: a list with four items or more:

```css
ul:has(> li:nth-child(4)) { columns: 2; }
```

**All except the one under the mouse**

```css
.cards:has(.card:hover) .card:not(:hover) { opacity: 0.5; }
```

**The previous sibling**: "a label right before a field with an error":

```css
label:has(+ input:invalid) { color: crimson; }
```

**External links**

```css
a[href^="http"]:not([href*="example.com"])::after { content: " ↗"; }
```

**An image without a description, to find mistakes**

```css
img:not([alt]) { outline: 5px solid red; }
```

**Lower the weight of defaults**

```css
:where(article) :where(h1, h2, p) { margin-block: 1em; }
```

Such rules are easy to override with any class: their specificity is zero.

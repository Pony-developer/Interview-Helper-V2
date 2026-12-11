Nesting used to need Sass. Since 2023 it's in the browser:

```css
.card {
  padding: 16px;

  h3 { margin: 0; }
  &:hover { background: lavender; }
  &.active { border-color: teal; }
  .dark & { background: black; }

  @media (width < 600px) {
    padding: 8px;
  }
}
```

`&` stands for the outer selector. Without it, a nested selector is a **descendant**: `h3` becomes `.card h3`. For "the same element" you need `&` with no space: `&:hover`, `&.active`. `.dark &` is "a card inside `.dark`".

## How it differs from Sass

- You can't glue names: `&__title` doesn't give `.card__title`. Write the class in full.
- `&` takes the specificity of the **strongest** selector in a list, like `:is()`. In `#a, .b { & p {…} }` even `.b p` counts as an id.

Don't nest deeper than two or three levels: selectors get stronger and harder to override.

## @scope

Limits styles to a part of the page:

```css
@scope (.card) to (.content) {
  img { border-radius: 8px; }
  :scope { border: 1px solid silver; }
}
```

"Style images inside `.card`, but not deeper than `.content`". Handy for an area with someone else's HTML inside. Here's a new rule of the cascade: with equal specificity, the style whose scope root is **closer** wins.

## @supports

Use a new feature only where it exists:

```css
.grid { display: flex; }

@supports (grid-template-rows: subgrid) {
  .grid { display: grid; }
}
```

This is *progressive enhancement*: first a simple version for everyone, then a better one. Often you don't even need `@supports`: an unknown line is simply skipped, so write the old value first and the new one after it.

Check support at **caniuse.com** or by the *Baseline* badge on MDN.

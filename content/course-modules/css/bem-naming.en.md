In CSS all names are **global**: a `.title` you write today will change a `.title` someone wrote a year ago. In a big project that's the main problem, and each approach below solves it in its own way.

## BEM: Block, Element, Modifier

```html
<article class="card card--featured">
  <h3 class="card__title">Tent</h3>
  <button class="card__button card__button--disabled">Buy</button>
</article>
```

- **Block** `card`: an independent part;
- **Element** `card__title`: a part that makes no sense without the block;
- **Modifier** `card--featured`: a variant. It's used **together with** the block's class, not instead of it.

```css
.card { padding: 16px; }
.card__title { margin: 0; }
.card--featured { border: 2px solid gold; }
```

Why it's good: every selector is one class, so specificity is the same everywhere; the name tells where to look; blocks don't affect each other.

Common mistakes:

- `card__header__title`: no elements of elements. Write `card__title`.
- `.card .card__title`: no nesting, that's the whole point.
- `card__title--red`: a modifier says **why**, not **how**: `--error`.

## Good names

Name by **meaning**, not by looks: `.btn-primary`, not `.btn-green`. Tomorrow the button turns blue and the name will lie.

A block doesn't set **its own outer margins**: it doesn't know where it will stand. The parent sets the gaps (`gap`).

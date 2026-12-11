Sass is a language that's compiled into CSS. Browsers don't understand it: `style.scss` becomes `style.css` during the build. You'll meet it in almost every project older than a couple of years.

## The main features

```scss
$brand: teal;

@mixin phone {
  @media (max-width: 600px) { @content; }
}

.card {
  color: $brand;

  &__title { font-weight: bold; }
  &--big { padding: 32px; }
  &:hover { color: color-mix(in oklch, $brand, black 10%); }
  .theme-dark & { color: white; }

  @include phone { padding: 8px; }
}
```

In Sass `&` is **text**, so `&__title` gives `.card__title`. In plain CSS it doesn't work.

## Loops and maps

```scss
$colors: (success: seagreen, error: crimson);

@each $name, $color in $colors {
  .alert--#{$name} { border-color: $color; }
}

@for $i from 1 through 3 {
  .mt-#{$i} { margin-top: $i * 4px; }
}
```

`#{…}` inserts a value into a name. This is what plain CSS still can't do.

## mixin, extend or function?

- `@mixin` inserts **declarations**: `@include button(red)`;
- `@function` returns **a value**: `width: rem(24)`;
- `%placeholder` with `@extend` joins selectors. It's better avoided: the result is unpredictable.

## Files

```scss
@use "tokens" as t;
.card { padding: t.$space; }
```

Files whose name starts with `_` aren't compiled by themselves. The old `@import` is deprecated; `@use` gives each file its own namespace.

## $variable or --variable?

`$` disappears at build time: breakpoints, loops. `--` lives in the browser: themes, states. They work well together.

Sass — мова, що компілюється в CSS. Браузери її не розуміють: `style.scss` стає `style.css` під час збирання. Ви зустрінете її майже в кожному проєкті, старшому за кілька років.

## Головні можливості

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

У Sass `&` — це **текст**, тож `&__title` дає `.card__title`. У звичайному CSS так не працює.

## Цикли та словники

```scss
$colors: (success: seagreen, error: crimson);

@each $name, $color in $colors {
  .alert--#{$name} { border-color: $color; }
}

@for $i from 1 through 3 {
  .mt-#{$i} { margin-top: $i * 4px; }
}
```

`#{…}` вставляє значення в ім'я. Саме цього звичайний CSS досі не вміє.

## mixin, extend чи function?

- `@mixin` вставляє **оголошення**: `@include button(red)`;
- `@function` повертає **значення**: `width: rem(24)`;
- `%placeholder` з `@extend` об'єднує селектори. Краще уникати: результат непередбачуваний.

## Файли

```scss
@use "tokens" as t;
.card { padding: t.$space; }
```

Файли, чиє ім'я починається з `_`, самі не компілюються. Старий `@import` застарів; `@use` дає кожному файлу власний простір імен.

## $змінна чи --змінна?

`$` зникає під час збирання: точки зламу, цикли. `--` живе в браузері: теми, стани. Вони добре працюють разом.

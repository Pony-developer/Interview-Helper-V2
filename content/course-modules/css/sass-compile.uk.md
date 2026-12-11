Перетворіть цей Sass на звичайний CSS **без вкладеності** (один рівень, повні селектори):

```scss
$brand: teal;
$space: 8px;

.card {
  padding: $space * 2;
  &__title { color: $brand; }
  &--big { padding: $space * 4; }
  &:hover &__title { color: crimson; }
  .wide & { max-width: 200px; }
}
```

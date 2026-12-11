SVG — малюнок із фігур, а не з пікселів, тож він чіткий за будь-якого розміру. А коли він прямо в HTML, його можна оформити CSS.

```html
<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M4 12h16" />
</svg>
```

`viewBox="0 0 24 24"` — власна система координат малюнка: 24 на 24 одиниці. А який він буде на екрані, вирішують `width` і `height` у CSS.

## Власні властивості SVG

| Властивість | Для чого |
| --- | --- |
| `fill` | колір усередині |
| `stroke` | колір контуру |
| `stroke-width` | його товщина |
| `stroke-linecap: round` | округлі кінці |
| `stroke-dasharray` | штрихи |

`color` і `background` на фігури не діють. Але є місток:

```css
.icon {
  width: 1.25em;
  height: 1.25em;
  fill: currentColor;
}
```

Тепер іконка бере колір і розмір тексту довкола. Змініть `color` під час наведення — зміниться й іконка.

## Як покласти SVG на сторінку

| Спосіб | Чи оформить CSS? | Кешується? |
| --- | --- | --- |
| прямо в HTML | так | ні |
| `<img src="a.svg">` | ні | так |
| `background: url(a.svg)` | ні | так |
| `mask: url(a.svg)` + `background` | колір — так | так |
| `<use href="sprite.svg#id">` | частково: `currentColor` і змінні | так |

## Лінія, що малюється

Зробіть один штрих завдовжки з усю лінію та відсуньте його з очей. А тоді поверніть:

```css
.line {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: draw 2s forwards;
}
@keyframes draw { to { stroke-dashoffset: 0; } }
```

З `pathLength="100"` в HTML браузер вважає будь-яку лінію завдовжки 100 одиниць, тож міряти не треба.

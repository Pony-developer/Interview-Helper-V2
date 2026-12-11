Підказка, меню чи порада мають стояти поруч із кнопкою. Раніше для цього був потрібен JavaScript, що міряв положення за кожної прокрутки. Тепер CSS уміє прив'язати один елемент до іншого.

```css
.btn { anchor-name: --menu-btn; }

.menu {
  position: absolute;
  position-anchor: --menu-btn;
  position-area: bottom span-right;
  margin-top: 4px;
}
```

`position-area` — це сітка 3×3 довкола якоря: `top`, `bottom`, `left`, `right`, `center` і поєднання на зразок `top left` або `bottom span-right` (знизу, починаючи від якоря й далі праворуч).

## Точні краї

```css
.tip {
  position: absolute;
  position-anchor: --target;
  bottom: anchor(top);
  left: anchor(center);
  translate: -50% -8px;
  width: anchor-size(width);
}
```

`anchor(top)` — положення верхнього краю якоря; `anchor-size(width)` — його ширина: випадне меню завширшки з поле.

## Коли бракує місця

```css
.menu {
  position-try-fallbacks: flip-block, flip-inline;
}
```

Якщо меню не вміщається знизу, браузер спробує зверху; далі — з іншого боку.

## Разом із popover

Найкраща пара: `popover` дає показ, приховування та верхній шар, а якорі — місце.

```html
<button popovertarget="m" style="anchor-name: --m">Menu</button>
<div id="m" popover style="position-anchor: --m; position-area: bottom">…</div>
```

Підтримка: Chrome і Edge з 2024 року, Safari з 2025-го; Firefox працює над нею. Загорніть у `@supports (anchor-name: --a)` і дайте простий запасний варіант.

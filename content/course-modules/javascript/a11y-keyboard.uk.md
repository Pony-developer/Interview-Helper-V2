## Порядок Tab

Tab іде за порядком елементів у DOM. Не переставляйте візуально через CSS те, що в розмітці стоїть інакше, і не вживайте додатного `tabindex`.

| `tabindex` | Значення |
| --- | --- |
| немає | як вирішить елемент (кнопки так, div ні) |
| `0` | входить у порядок Tab там, де стоїть |
| `-1` | не в порядку Tab, але фокус можна дати через `el.focus()` |
| `1` і більше | стрибає поперед усіх: не треба |

## Діалог

1. Відкриваючи, запам'ятайте активний елемент і перенесіть фокус усередину.
2. Поки відкритий, Tab ходить по колу всередині (**пастка фокуса**), а Escape закриває.
3. Закриваючи, поверніть фокус на елемент, який його відкрив.

Нативний `<dialog>`, відкритий через `showModal()`, сам робить пункти 1 і 2 та робить решту сторінки неактивною.

```js
let opener = null;
function openDialog(dialog) {
  opener = document.activeElement;
  dialog.showModal();
}
function closeDialog(dialog) {
  dialog.close();
  opener?.focus();
}
```

## Блукальний tabindex (roving tabindex)

У групі (вкладки, панель інструментів, список варіантів) Tab заходить у групу **один раз**, а всередині ходять стрілки. Лише поточний елемент має `tabindex="0"`, решта — `-1`.

```js
function onKey(event, items, current) {
  const moves = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  let next = current;
  if (event.key in moves) next = (current + moves[event.key] + items.length) % items.length;
  if (event.key === "Home") next = 0;
  if (event.key === "End") next = items.length - 1;
  if (next === current) return current;
  event.preventDefault();
  items[current].tabIndex = -1;
  items[next].tabIndex = 0;
  items[next].focus();
  return next;
}
```

## У SPA

Після переходу в SPA перенесіть фокус на новий заголовок (`<h1 tabindex="-1">`) і оновіть `document.title`. Інакше користувач програми читання з екрана не дізнається, що щось сталося.

## Не забудьте видимий фокус

```css
:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
```

`:focus-visible` показує рамку для клавіатури й ховає її під час кліку мишею: компроміс, яким задоволені всі.

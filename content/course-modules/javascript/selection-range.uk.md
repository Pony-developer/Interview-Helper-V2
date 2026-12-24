Коли користувач виділяє текст, браузер зберігає це як **діапазон** (Range): дві точки в дереві, початок і кінець. На цьому тримаються редактори, коментарі до фрагмента, кнопка «копіювати» і підсвічування знайденого.

## Точка — це вузол і зсув

- у **текстовому** вузлі зсув означає номер символу;
- в **елементі** — номер дочірнього вузла.

```js
// <p id="p">Hello, <b>world</b></p>
const p = document.getElementById("p");
const range = new Range();
range.setStart(p.firstChild, 2);              // "He|llo, "
range.setEnd(p.querySelector("b").firstChild, 3); // "wor|ld"
console.log(range.toString());                // llo, wor
```

Готові скорочення: `range.selectNode(el)` охоплює елемент разом із тегом, `range.selectNodeContents(el)` — лише вміст.

## Що вміє діапазон

| Метод | Дія |
| --- | --- |
| `cloneContents()` | копія у `DocumentFragment` |
| `extractContents()` | вирізати |
| `deleteContents()` | видалити |
| `insertNode(node)` | вставити на початку |
| `surroundContents(el)` | загорнути; помилка, якщо діапазон перетинає межу тегу |
| `getBoundingClientRect()` | де він на екрані (для спливної панелі) |

## Виділення користувача

```js
document.addEventListener("selectionchange", () => {
  const selection = document.getSelection();
  if (selection.isCollapsed) return hideToolbar();   // only a cursor
  const box = selection.getRangeAt(0).getBoundingClientRect();
  showToolbar(box.left, box.top);
});
```

- `anchorNode` / `focusNode` — де виділення **почали** і де скінчили. Якщо вели справа наліво, `focus` стоїть перед `anchor`, а от у `Range` початок завжди раніше за кінець.
- `selection.toString()` дає текст.
- Щоб виділити щось самому: `selection.removeAllRanges()`, потім `selection.addRange(range)`. Або коротко: `selection.selectAllChildren(el)`.

## Поля форми живуть окремо

Усередині `input` і `textarea` вузлів немає, тому там власні властивості:

```js
const { selectionStart: from, selectionEnd: to } = area;
area.setRangeText(`**${area.value.slice(from, to)}**`, from, to, "end"); // bold in Markdown
area.focus();
area.select();   // select everything
```

`setRangeText` змінює текст і ставить курсор. Якщо просто присвоїти `value`, курсор стрибне в кінець.

## Заборонити чи підсвітити

- `user-select: none` у CSS прибирає виділення там, де воно заважає (кнопки, ручки перетягування). Не забороняйте виділяти сам текст: це дратує й нічого не захищає.
- Щоб **підсвітити** знайдене, не обов'язково змінювати DOM. CSS Custom Highlight API фарбує діапазони напряму:

```js
CSS.highlights.set("found", new Highlight(range1, range2));
// ::highlight(found) { background: gold; }
```

## Копіювання

Для кнопки «копіювати» виділяти нічого не треба: `await navigator.clipboard.writeText(text)`. Працює лише через HTTPS і після дії користувача.

Докладніше: [Selection і Range](https://uk.javascript.info/selection-range).

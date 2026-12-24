Спливна підказка, прилипла шапка, «завантажити ще» внизу списку: усе це задачі на розміри й координати. Плутанина виникає через те, що систем координат дві, а властивостей із майже однаковими назвами — десяток.

## Розміри елемента

Від зовнішнього краю до вмісту: рамка → смуга прокручування → внутрішній відступ → вміст.

| Властивість | Що входить |
| --- | --- |
| `offsetWidth` / `offsetHeight` | усе разом із рамкою |
| `clientWidth` / `clientHeight` | вміст і відступи, без рамки та смуги прокручування |
| `scrollWidth` / `scrollHeight` | як `client…`, але з **невидимою** прокрученою частиною |
| `clientTop` / `clientLeft` | товщина рамки |

Усі вони — цілі числа лише для читання. Дробові значення дає `getBoundingClientRect()`. У прихованого елемента (`display: none`) усюди нулі, тож виміряти його заздалегідь не вийде.

Не беріть для розрахунків `getComputedStyle(el).width`: це рядок (`"200px"`, а то й `"auto"`), і він залежить від `box-sizing`.

## Прокручування

```js
// how much is left to the bottom
const left = el.scrollHeight - el.scrollTop - el.clientHeight;
if (left < 50) loadMore();

el.scrollTop = el.scrollHeight;                       // to the very end
el.scrollBy({ top: 100, behavior: "smooth" });        // relative
el.scrollTo({ top: 0, behavior: "smooth" });          // absolute
item.scrollIntoView({ block: "nearest" });            // show the element
```

`scrollTop` може бути дробовим, тому рівність `left === 0` ненадійна: порівнюйте з невеликим запасом.

Щоб заборонити прокручування сторінки під діалогом, ставлять `overflow: hidden` на `body`. Смуга зникає, і сторінка стрибає вбік. Виправляє це `scrollbar-gutter: stable` у CSS.

## Розміри вікна

- `document.documentElement.clientWidth` — ширина без смуги прокручування: саме стільки місця для вмісту.
- `window.innerWidth` — разом зі смугою.
- `window.scrollY` — наскільки прокручено сторінку.

## Дві системи координат

| | Відносно вікна | Відносно документа |
| --- | --- | --- |
| Події миші | `clientX`, `clientY` | `pageX`, `pageY` |
| Елемент | `getBoundingClientRect()` | додайте `scrollX` / `scrollY` |
| Стиль, що пасує | `position: fixed` | `position: absolute` у `body` |

Координати вікна змінюються під час прокручування, координати документа — ні.

```js
function pageCoords(el) {
  const box = el.getBoundingClientRect();
  return { top: box.top + window.scrollY, left: box.left + window.scrollX };
}
```

## Підказка, що не вилазить за край

```js
function placeTooltip(tip, target) {
  const box = target.getBoundingClientRect();
  let left = box.left + (box.width - tip.offsetWidth) / 2;
  let top = box.top - tip.offsetHeight - 5;            // above
  const max = document.documentElement.clientWidth - tip.offsetWidth;
  left = Math.max(0, Math.min(left, max));
  if (top < 0) top = box.bottom + 5;                   // no room: below
  tip.style.position = "fixed";
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}
```

`document.elementFromPoint(x, y)` відповідає на зворотне запитання: який елемент видно в цій точці вікна.

## Не змушуйте браузер рахувати двічі

Читання будь-якого з цих розмірів після зміни стилів змушує браузер **негайно** перерахувати розмітку. У циклі «змінив — прочитав» це сотні перерахунків. Спершу прочитайте все, потім змінюйте.

Докладніше: [Розмір і прокрутка елемента](https://uk.javascript.info/size-and-scroll), [Координати](https://uk.javascript.info/coordinates).

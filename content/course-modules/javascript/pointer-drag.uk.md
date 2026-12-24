Повзунок, картка на дошці, зміна ширини панелі: усе це одна схема з трьох подій. Зробимо її один раз правильно.

## Основа: натиснули, повели, відпустили

```js
ball.addEventListener("pointerdown", (event) => {
  const box = ball.getBoundingClientRect();
  const shiftX = event.clientX - box.left;     // where inside the ball we grabbed it
  const shiftY = event.clientY - box.top;
  ball.setPointerCapture(event.pointerId);     // all further events come to the ball

  const move = (e) => {
    ball.style.left = `${e.clientX - shiftX}px`;
    ball.style.top = `${e.clientY - shiftY}px`;
  };
  const stop = () => {
    ball.removeEventListener("pointermove", move);
    ball.removeEventListener("pointerup", stop);
    ball.removeEventListener("pointercancel", stop);
  };
  ball.addEventListener("pointermove", move);
  ball.addEventListener("pointerup", stop);
  ball.addEventListener("pointercancel", stop);
});
```

```css
.ball { position: fixed; touch-action: none; user-select: none; }
```

## Навіщо кожна дрібниця

| Деталь | Що буде без неї |
| --- | --- |
| `shiftX`, `shiftY` | елемент стрибне кутом під курсор |
| `setPointerCapture` | швидкий рух виведе курсор за межі елемента, і він «відчепиться» |
| `pointercancel` | дзвінок чи жест системи лишить елемент «у руці» назавжди |
| `touch-action: none` | на телефоні браузер почне прокручувати сторінку й забере подію |
| `user-select: none` | разом з елементом виділятиметься текст |
| `ondragstart = () => false` | для картинок і посилань почнеться вбудоване перетягування браузера |

## Чому Pointer, а не Mouse

Події вказівника однакові для миші, пальця й пера. Додатково вони знають `pointerType`, `pressure` та `pointerId` (кілька пальців водночас). Окремі `mousedown` і `touchstart` більше не потрібні.

## Над чим зараз курсор

Елемент, який тягнуть, перебуває під курсором, тож саме він і є `event.target`. Щоб знайти ціль під ним, його на мить ховають:

```js
function dropTarget(x, y, dragged) {
  dragged.hidden = true;
  const below = document.elementFromPoint(x, y);
  dragged.hidden = false;
  return below?.closest(".droppable") ?? null;   // null outside the window
}
```

Інший спосіб — `pointer-events: none` на елементі, поки його тягнуть.

## Повзунок: одна вісь і межі

```js
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const position = (clientX, track, thumb, shiftX) =>
  clamp(clientX - shiftX - track.left, 0, track.width - thumb.width);
console.log(position(500, { left: 100, width: 300 }, { width: 20 }, 5)); // 280
```

Розрахунок винесено в чисту функцію, тож його легко перевірити без браузера.

## mouseover чи mouseenter

| | Спливає | Перехід на дочірній елемент |
| --- | --- | --- |
| `mouseover` / `mouseout` | так | нові події |
| `mouseenter` / `mouseleave` | ні | тиша |

Для однієї спливної підказки беріть `mouseenter`. Для делегування підходить лише `mouseover`, бо він спливає; звідки прийшов курсор, показує `event.relatedTarget`. Курсор може перестрибнути через елементи, тож не розраховуйте, що побачите кожен.

## Не забудьте про клавіатуру

Перетягування недоступне тим, хто не користується мишею. Дайте другий шлях: стрілки для повзунка (а краще справжній `<input type="range">`), кнопки «вгору» й «вниз» для списку.

Вбудований HTML Drag and Drop (`draggable`, `dragstart`, `drop`) лишіть для **файлів** із комп'ютера та перенесення між вікнами: на дотикових екранах він працює погано.

Докладніше: [Drag'n'Drop з подіями миші](https://uk.javascript.info/mouse-drag-and-drop), [Події вказівника](https://uk.javascript.info/pointer-events).

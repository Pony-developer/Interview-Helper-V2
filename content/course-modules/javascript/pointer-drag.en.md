A slider, a card on a board, a resizable panel: they all follow one scheme of three events. Let's do it properly once.

## The basis: press, move, release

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

## Why every little thing is there

| Detail | What happens without it |
| --- | --- |
| `shiftX`, `shiftY` | the element jumps with its corner under the cursor |
| `setPointerCapture` | a quick move takes the cursor off the element, and it "falls off" |
| `pointercancel` | a phone call or a system gesture leaves the element "in the hand" forever |
| `touch-action: none` | on a phone the browser starts scrolling the page and takes the event away |
| `user-select: none` | text gets selected along with the element |
| `ondragstart = () => false` | images and links start the browser's built-in dragging |

## Why Pointer and not Mouse

Pointer events are the same for a mouse, a finger and a pen. They also know `pointerType`, `pressure` and `pointerId` (several fingers at once). You no longer need separate `mousedown` and `touchstart`.

## What is under the cursor now

The dragged element is under the cursor, so it is the `event.target` itself. To find the target below, it is hidden for a moment:

```js
function dropTarget(x, y, dragged) {
  dragged.hidden = true;
  const below = document.elementFromPoint(x, y);
  dragged.hidden = false;
  return below?.closest(".droppable") ?? null;   // null outside the window
}
```

Another way is `pointer-events: none` on the element while it is being dragged.

## A slider: one axis and limits

```js
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const position = (clientX, track, thumb, shiftX) =>
  clamp(clientX - shiftX - track.left, 0, track.width - thumb.width);
console.log(position(500, { left: 100, width: 300 }, { width: 20 }, 5)); // 280
```

The calculation is a pure function, so it is easy to test without a browser.

## mouseover or mouseenter

| | Bubbles | Moving onto a child element |
| --- | --- | --- |
| `mouseover` / `mouseout` | yes | new events |
| `mouseenter` / `mouseleave` | no | silence |

For a single tooltip use `mouseenter`. For delegation only `mouseover` will do, because it bubbles; `event.relatedTarget` shows where the cursor came from. The cursor may jump over elements, so don't count on seeing every one.

## Remember the keyboard

Dragging isn't available to people who don't use a mouse. Give them another way: arrow keys for a slider (or better, a real `<input type="range">`), "up" and "down" buttons for a list.

Leave the built-in HTML Drag and Drop (`draggable`, `dragstart`, `drop`) for **files** from the computer and for moving things between windows: it works poorly on touch screens.

Read more: [Drag'n'Drop with mouse events](https://javascript.info/mouse-drag-and-drop), [Pointer events](https://javascript.info/pointer-events).

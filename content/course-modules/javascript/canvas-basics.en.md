`<canvas>` is a bitmap that you draw on with JavaScript. Unlike the DOM, it remembers only pixels: no elements, no events on shapes. That makes it fast for games, charts with thousands of points and image editing.

```js
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
ctx.fillStyle = "#0b6b4a";
ctx.fillRect(10, 10, 100, 50);          // x, y, width, height
ctx.beginPath();
ctx.arc(200, 35, 25, 0, Math.PI * 2);   // a circle
ctx.strokeStyle = "red";
ctx.lineWidth = 3;
ctx.stroke();
ctx.font = "16px sans-serif";
ctx.fillText("Hello", 10, 90);
```

## Coordinates

`(0, 0)` is the **top left** corner, `y` grows **downwards**. Angles are in radians: a full turn is `2 * Math.PI`, and degrees convert as `deg * Math.PI / 180`.

## Sharp on high-density screens

A phone has 2–3 physical pixels per CSS pixel. Without care, canvas looks blurry:

```js
const ratio = window.devicePixelRatio || 1;
canvas.width = canvas.clientWidth * ratio;   // pixels of the bitmap
canvas.height = canvas.clientHeight * ratio;
ctx.scale(ratio, ratio);                     // keep drawing in CSS pixels
```

## Animation

Each frame: clear, update the state, draw.

```js
function frame(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  update(now);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

Keep the state (positions, speeds) in ordinary objects; canvas is only the picture of it. Clicks are checked by geometry: is the point inside the circle? That's the next lecture.

## Canvas, SVG or the DOM?

| | Canvas | SVG / DOM |
| --- | --- | --- |
| Thousands of moving objects | yes | slow |
| Events on each shape | by hand | built in |
| Accessibility, text selection | hard | natural |
| Zooming without blur | redraw | free |

For a chart of 20 bars, SVG is simpler. For 50 000 points or a game, canvas. For millions of points or 3D, WebGL or WebGPU.

`<canvas>` — це растрове полотно, на якому малюють із JavaScript. На відміну від DOM, воно пам'ятає лише пікселі: ні елементів, ні подій на фігурах. Тому воно швидке для ігор, графіків із тисячами точок і редагування зображень.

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

## Координати

`(0, 0)` — **лівий верхній** кут, `y` зростає **вниз**. Кути в радіанах: повний оберт — `2 * Math.PI`, а градуси переводять як `deg * Math.PI / 180`.

## Чіткість на щільних екранах

У телефона 2–3 фізичні пікселі на один CSS-піксель. Без уваги до цього canvas розмитий:

```js
const ratio = window.devicePixelRatio || 1;
canvas.width = canvas.clientWidth * ratio;   // pixels of the bitmap
canvas.height = canvas.clientHeight * ratio;
ctx.scale(ratio, ratio);                     // keep drawing in CSS pixels
```

## Анімація

Кожен кадр: очистити, оновити стан, намалювати.

```js
function frame(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  update(now);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

Стан (позиції, швидкості) тримайте у звичайних об'єктах; canvas — лише його зображення. Кліки перевіряють геометрією: чи точка всередині кола? Це наступна лекція.

## Canvas, SVG чи DOM?

| | Canvas | SVG / DOM |
| --- | --- | --- |
| Тисячі рухомих об'єктів | так | повільно |
| Події на кожній фігурі | вручну | вбудовано |
| Доступність, виділення тексту | важко | природно |
| Масштабування без розмиття | перемалювати | безкоштовно |

Для графіка на 20 стовпців простіший SVG. Для 50 000 точок чи гри — canvas. Для мільйонів точок або 3D — WebGL чи WebGPU.

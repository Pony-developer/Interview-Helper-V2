## Points and distances

```js
const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const lerp = (from, to, t) => from + (to - from) * t;     // the value at the share t
const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
```

`lerp` and `clamp` are everywhere: animations, sliders, progress bars, zooming.

## Hit tests

| Shape | The point is inside when |
| --- | --- |
| a rectangle | `x >= left && x <= right && y >= top && y <= bottom` |
| a circle | `distance(point, centre) <= radius` |
| two rectangles overlap | neither is fully to the left, right, above or below the other |

Two rectangles `a` and `b` overlap if `a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top`. This test is the basis of collisions in games and of `IntersectionObserver` in the browser.

## Rotation

To rotate a point by an angle around the origin:

```js
const rotate = ({ x, y }, angle) => ({
  x: x * Math.cos(angle) - y * Math.sin(angle),
  y: x * Math.sin(angle) + y * Math.cos(angle),
});
```

Floating-point arithmetic makes `cos(90°)` equal to `6e-17`, not 0. Round when you print.

## Colours

| Format | Example | Good for |
| --- | --- | --- |
| hex | `#1d4ed8` | storing, CSS |
| RGB | `rgb(29 78 216)` | computing, canvas pixels |
| HSL | `hsl(224 76% 48%)` | making lighter, darker, a palette |
| OKLCH | `oklch(0.49 0.22 264)` | colours equally bright to the eye |

To make a colour lighter, change L in HSL; to make a palette, rotate H. Hex is just RGB written in base 16: `#1d4ed8` is `1d`, `4e`, `d8`, that is 29, 78, 216.

## Contrast

Text must stay readable: WCAG asks for a contrast of at least **4.5 : 1** for ordinary text. It's computed from the relative brightness of the two colours, and you'll compute it in the practice.

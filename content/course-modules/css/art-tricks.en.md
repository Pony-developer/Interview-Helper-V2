Why draw pictures in CSS? Not for work. But there's no better way to feel positioning, gradients, shadows and pseudo-elements: the result is seen at once, and it's fun.

**One element gives three**: itself, `::before` and `::after`.

**Shadows are free copies.** Each shadow repeats the shape, so dozens of dots can be drawn by one element:

```css
.dot { width: 10px; height: 10px; box-shadow: 20px 0 red, 40px 0 gold, 60px 0 teal; }
```

**Gradients are free rectangles and circles:**

```css
.grid { background: linear-gradient(gray 1px, transparent 1px) 0 0 / 100% 20px; }
.dots { background: radial-gradient(circle, teal 4px, transparent 5px) 0 0 / 20px 20px; }
```

Position and size after the color: `position / size`. That's how patterns are made without pictures.

**border-radius** with two values across a slash makes ellipses, eggs and drops: `border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%`.

**Centering a child** in a picture: `position: absolute; inset: 0; margin: auto`.

**Units**: set `font-size` on the picture and measure everything in `em`. Then the whole drawing scales with one number.

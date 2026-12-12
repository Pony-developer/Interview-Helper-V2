Write the class `TextCanvas(width, height)`, a canvas whose pixels are characters (`.` by default):

- `point(x, y, ch = "#")`: points outside the canvas are ignored;
- `line(x0, y0, x1, y1, ch)`: **Bresenham's algorithm**, which draws a line with integers only;
- `rect(x, y, w, h, ch)`: the outline;
- `fill(x, y, ch)`: fills the area of the same character around the point (like the paint bucket);
- `toString()`: the lines joined by `\n`.

All drawing methods return `this`.

## Expected output

```text
++++++++++++++++
+              +
+ \\        // +
+   \\\\////   +
+   ////\\\\   +
+ //        \\ +
+              +
++++++++++++++++
#oooo
#oooo
#----
```

`transform` moves, rotates and scales an element **after** layout. Neighbors don't notice: the original place stays.

```css
.a { transform: translate(20px, -10px); }
.b { transform: rotate(45deg); }
.c { transform: scale(1.2); }
.d { transform: skewX(10deg); }
```

- `translate(50%, 0)`: percentages are of the element's **own** size.
- `rotate`: clockwise, in `deg` or `turn` (`0.5turn` is upside down).
- `scale(-1, 1)`: a mirror image.

## The order matters

Functions run from **left to right**, each in the axes left by the previous one:

```css
.x { transform: rotate(90deg) translateX(100px); }
.y { transform: translateX(100px) rotate(90deg); }
```

`.x` turns and then goes along its new axis, that is **down**. `.y` goes right and turns in place.

## Separate properties

```css
.card { translate: 0 -4px; rotate: 2deg; scale: 1.05; }
```

They are handier: change `scale` on hover and don't lose `rotate`. With one `transform` the second rule replaces the first one entirely.

`transform-origin: left top` sets the point it turns around (the center by default).

## 3D

```css
.scene { perspective: 800px; }
.card { transform: rotateY(40deg); transform-style: preserve-3d; }
.back { backface-visibility: hidden; transform: rotateY(180deg); }
```

`perspective` on the parent gives depth: the smaller, the stronger. `preserve-3d` keeps children in 3D. `backface-visibility: hidden` hides the back side: that's all you need for a flipping card.

Remember: `transform` doesn't work on plain inline elements, and it creates a stacking context.

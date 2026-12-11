```css
.a { color: tomato; }
.b { color: #ff6347; }
.c { color: rgb(255 99 71); }
.d { color: hsl(9 100% 64%); }
.e { color: oklch(0.7 0.18 33); }
```

All five are close to the same red.

- **Names**: 148 of them, good for learning.
- **Hex**: two hexadecimal digits each for red, green, blue. `#f63` is short for `#ff6633`. A fourth pair is transparency: `#ff634780`.
- **rgb()**: the same numbers from 0 to 255.
- **hsl()**: hue (0–360 on the color wheel), saturation, lightness. Easy to adjust by hand: for a darker shade lower the last number.
- **oklch()**: lightness, chroma, hue. Looks even to the eye: at the same lightness yellow and blue really seem equally light. It's the best choice for palettes.

## Transparency

Add it after a slash: `rgb(0 0 0 / 50%)`. This makes only that color transparent. `opacity: 0.5` makes the **whole element** transparent together with its text and children.

## Useful keywords and functions

`currentColor` is the element's text color. Borders and shadows use it by default, and icons can too:

```css
.icon { fill: currentColor; }
.btn:hover { background: color-mix(in oklch, seagreen, black 15%); }
.soft { background: rgb(from seagreen r g b / 20%); }
```

`color-mix` mixes two colors: here, 15% black makes the button darker. The last line is *relative color syntax*: take a color apart and change a part of it.

## Contrast

Text must be readable. The accessibility standard (WCAG AA) asks for a contrast of at least **4.5:1** for normal text and **3:1** for large text. Light gray on white usually fails. DevTools shows the contrast in the color picker. And never use color as the only signal: about 1 in 12 men has trouble telling red from green.

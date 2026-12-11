For years we mixed colors in `rgb` and `hsl`, and both lie to the eye. In `hsl`, yellow and blue at "50% lightness" look completely different: yellow is bright, blue is dark. **oklch** was designed so that the numbers match what we see.

```css
.badge { background: oklch(0.72 0.15 150); }
```

| Part | Range | Means |
| --- | --- | --- |
| L | 0–1 | lightness, as the eye sees it |
| C | 0–about 0.37 | chroma, how vivid |
| H | 0–360 | hue |

So a palette is simple: keep the hue, change the lightness in even steps.

```css
:root {
  --green-100: oklch(0.95 0.05 150);
  --green-500: oklch(0.65 0.15 150);
  --green-900: oklch(0.30 0.08 150);
}
```

Another hue with the same L and C looks **equally** light: perfect for status colors.

oklch can also show colors outside sRGB, which modern screens (P3) can display. The browser fits colors that the screen can't show.

## Mixing

```css
.btn:hover { background: color-mix(in oklch, var(--brand), black 15%); }
.soft { background: color-mix(in srgb, var(--brand) 12%, transparent); }
```

The first is a darker shade; the second is a pale tint for backgrounds. One brand variable gives the whole set.

## Relative colors

Take a color apart and build a new one from its pieces:

```css
.ghost { background: rgb(from var(--brand) r g b / 10%); }
.lighter { color: oklch(from var(--brand) calc(l + 0.2) c h); }
```

`from` lets you change one part and keep the others: the transparency, or just the lightness.

## How the browser shows them

`getComputedStyle` returns such colors as `oklch(...)` or `color(srgb ...)`, not `rgb`. Keep that in mind when you compare colors in tests.

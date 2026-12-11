SVG is a drawing made of shapes rather than pixels, so it stays sharp at any size. And when it's right in the HTML, CSS can style it.

```html
<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M4 12h16" />
</svg>
```

`viewBox="0 0 24 24"` is the drawing's own coordinate system: 24 by 24 units. CSS `width` and `height` decide how large it'll be on the screen.

## SVG's own properties

| Property | For |
| --- | --- |
| `fill` | the color inside |
| `stroke` | the outline's color |
| `stroke-width` | its thickness |
| `stroke-linecap: round` | rounded ends |
| `stroke-dasharray` | dashes |

`color` and `background` don't work on shapes. But there's a bridge:

```css
.icon {
  width: 1.25em;
  height: 1.25em;
  fill: currentColor;
}
```

Now the icon takes the color and size of the text around it. Change `color` on hover and the icon changes too.

## Ways to put an SVG on a page

| Way | Can CSS restyle it? | Cached? |
| --- | --- | --- |
| right in the HTML | yes | no |
| `<img src="a.svg">` | no | yes |
| `background: url(a.svg)` | no | yes |
| `mask: url(a.svg)` + `background` | the color, yes | yes |
| `<use href="sprite.svg#id">` | partly: `currentColor` and variables | yes |

## The drawing line

Make one dash as long as the whole line, and push it out of sight. Then bring it back:

```css
.line {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: draw 2s forwards;
}
@keyframes draw { to { stroke-dashoffset: 0; } }
```

With `pathLength="100"` in the HTML, the browser counts any line as 100 units long, so you don't have to measure.

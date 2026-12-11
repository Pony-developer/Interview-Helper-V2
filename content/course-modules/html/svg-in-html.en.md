SVG is a picture made of text: shapes with coordinates. It's sharp at any size, weighs little, and can be put right into HTML.

```html
<svg viewBox="0 0 100 100" width="50" height="50">
  <circle cx="50" cy="50" r="40" fill="gold" />
</svg>
```

`viewBox="x y width height"` is the ruler inside; `width` and `height` are the size on the page. Here the coordinates go up to 100, and the picture is 50px.

| Shape | Attributes |
| --- | --- |
| `<rect>` | `x y width height rx` |
| `<circle>` | `cx cy r` |
| `<line>` | `x1 y1 x2 y2` |
| `<polygon>` | `points="50,0 100,100 0,100"` |
| `<path>` | `d="M10 10 L90 90"`: a line of any form |
| `<text>` | `x y` |
| `<g>` | a group |

`fill` is the color inside, `stroke` and `stroke-width` the contour. `currentColor` is the color of the text around: an icon changes color together with the button. Inside SVG tags close with a slash: `<circle … />`. The Y axis goes **down**.

## Four ways to insert

| How | Colors from CSS | Cached |
| --- | --- | --- |
| `<img src="a.svg" alt>` | no | yes |
| inline `<svg>` | yes | no |
| `<svg><use href="icons.svg#star"/></svg>` | partly | yes |
| `background` in CSS | no | yes |

A sprite: drawings lie in `<symbol id="star" viewBox="…">` and are shown through `<use href="#star" />`.

## Accessibility

- a decorative icon: `aria-hidden="true"`;
- a meaningful one: `role="img"` and `<title>` as the first child or `aria-label`.

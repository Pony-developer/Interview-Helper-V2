1. HTML becomes the **DOM** tree; CSS becomes the **CSSOM** tree.
2. Together they make the **render tree**: only what's visible (with `display: none` an element isn't in it).
3. **Layout** (reflow): sizes and positions.
4. **Paint**: colors and text.
5. **Composite**: putting the layers together.

## CSS blocks rendering

The browser shows **nothing** until it has loaded all the CSS in `<head>`, otherwise the page would flash unstyled. So:

- less CSS, minified and compressed;
- no `@import` inside CSS files: they load one after another rather than together;
- CSS for special cases doesn't block: `<link media="print">`;
- critical CSS of the first screen can be put right into the HTML.

## Fonts and shifts

Core Web Vitals, Google's page quality measures, depend on CSS too:

- **LCP**: when the main thing appeared. Harmed by heavy CSS and fonts. `<link rel="preload">` for the main font helps.
- **CLS**: how much the page jumps. Cure: image sizes in the HTML, `aspect-ratio`, reserved space, a fallback font close in size (`size-adjust`).
- **INP**: how fast the page responds. Harmed by a very large DOM and expensive layout.

## Long pages

```css
.comment {
  content-visibility: auto;
  contain-intrinsic-size: auto 200px;
}
```

The browser doesn't draw what's off the screen. On long lists that's several times faster. The second line gives an approximate height so the scrollbar doesn't jump.

`contain: content` promises that the inside of a block doesn't affect the outside, so recalculation stays local.

## Do selectors matter?

Almost not. The browser reads them from right to left and does it very fast. The amount of CSS and the number of elements matter more.

In a CSS battle you get a target picture of 400×300 pixels and must reproduce it exactly. The HTML is one or two empty elements, so everything is drawn by CSS: sizes, positions, gradients, shadows, pseudo-elements.

The checker here measures the result: positions to within a pixel or two and the colors of the shapes. Advice:

- start with `body { margin: 0 }`: the browser's 8px margin shifts everything;
- the stage is `.stage { width: 400px; height: 300px }`;
- calculate positions on paper: the center of a 400×300 stage is (200, 150);
- `position: absolute` with `left`/`top`, or grid with `place-items: center`;
- one element gives three shapes: itself, `::before` and `::after`;
- `box-shadow` copies a shape: concentric rings, rows of dots.

Real battle sites also count the characters in your code: the shorter the better. Here clarity counts more.

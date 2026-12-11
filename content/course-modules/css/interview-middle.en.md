**What is a stacking context and what creates it?**
A group of elements whose `z-index` is compared only inside the group. It's created by a positioned element with `z-index`, by `opacity` below 1, `transform`, `filter`, `isolation: isolate`, `fixed` and `sticky`. A typical bug: a dropdown with `z-index: 9999` inside a header with `transform` lies under its neighbor. The cure is raising the header itself.

**What is a BFC?**
A block formatting context: an area in which floats and margins don't affect the outside. `display: flow-root` creates it. Used to contain floats and stop margin collapse.

**How does `flex: 1` work?**
It's `1 1 0%`: basis zero, so all the width is shared equally. `flex: auto` starts from the content's size. An item doesn't shrink below its content because of `min-width: auto`; `min-width: 0` fixes that.

**`auto-fit` and `auto-fill`?**
Both make as many columns as fit. When there are few items, `auto-fit` collapses empty columns and stretches the items, and `auto-fill` keeps the columns.

**How do container queries differ from media queries?**
They look at the size of the parent, not the window, so one component adapts to any place. The parent needs `container-type: inline-size`.

**CSS variables or Sass variables?**
Sass variables disappear during the build. CSS ones live in the browser: they inherit, change in media queries and from JavaScript. That's how dark themes are made.

**How do you make an animation smooth?**
Animate only `transform` and `opacity`: they need no layout or paint. Respect `prefers-reduced-motion`. For a moved element I use `translate`, not `top`.

**What does `:has()` give you?**
It selects an element by what's inside it or after it: a form with an error, a card with a picture, all stars before the one under the mouse. Previously that needed JavaScript.

**How would you build a responsive layout?**
Mobile first: base styles without queries, then `min-width`. Where possible, without queries at all: `auto-fit`, `clamp()`, `flex-wrap`. I pick breakpoints by the content. For components, container queries.

**How do you support old browsers?**
I look at the project's audience and Baseline. Put a simple value first, a new one after it; `@supports` for larger things. Autoprefixer for prefixes.

**How do you keep CSS in order on a large project?**
Local names (BEM or CSS Modules), low specificity, tokens in variables, layers with `@layer`, a linter (Stylelint).

| Property | For |
| --- | --- |
| `scroll-behavior: smooth` | smooth jumps to `#anchors` |
| `scroll-margin-top: 80px` | a heading isn't hidden under a sticky header |
| `scroll-padding-top: 80px` | the same, set once on the scroll container |
| `overscroll-behavior: contain` | scrolling a window doesn't scroll the page behind it |
| `scrollbar-gutter: stable` | the page doesn't jump when a scrollbar appears |
| `scrollbar-width: thin` / `scrollbar-color` | a thin scrollbar in your colors |
| `scroll-snap-*` | carousels that stick |
| `overflow: clip` | cuts off, but isn't a scroll container: `sticky` keeps working |

## Scroll-driven animations

An animation can follow scrolling instead of time:

```css
.progress {
  position: fixed;
  inset: 0 0 auto;
  height: 4px;
  background: teal;
  transform-origin: left;
  animation: fill linear;
  animation-timeline: scroll(root);
}
@keyframes fill { from { scale: 0 1; } }
```

`scroll(root)` is the page's scrolling. For an element passing through the screen there's `view()`:

```css
.reveal {
  animation: appear linear both;
  animation-timeline: view();
  animation-range: entry 0% entry 100%;
}
@keyframes appear { from { opacity: 0; translate: 0 40px; } }
```

`animation-range` says which part of the passage to use: `entry` (coming in), `exit` (going out), `cover` (the whole way).

These animations run off the main thread, so they're smoother than JavaScript's `scroll` listeners. Write `animation-timeline` after the `animation` shorthand, which resets it. Respect `prefers-reduced-motion` here too.

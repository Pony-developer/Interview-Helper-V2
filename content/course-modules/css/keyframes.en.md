A transition needs a trigger and has only two states. An animation starts by itself, can have many steps and repeat.

```css
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.heart { animation: pulse 1s ease-in-out infinite; }
```

`from` is `0%`, `to` is `100%`. If you leave out the first or the last step, the element's own style is used.

| Property | What it sets |
| --- | --- |
| `animation-name` | which keyframes |
| `animation-duration` | how long; **0s by default**, so without it nothing happens |
| `animation-timing-function` | speed, **between each pair of steps** |
| `animation-delay` | wait; a negative one starts from the middle |
| `animation-iteration-count` | how many times; `infinite` |
| `animation-direction` | `alternate` goes there and back |
| `animation-fill-mode` | what's before and after |
| `animation-play-state` | `paused` |

## fill-mode, a favorite question

After the animation ends, the element jumps back to its own style.

- `forwards`: keep the last frame.
- `backwards`: show the first frame during the delay.
- `both`: both.

## One after another

```css
.item { animation: appear 400ms ease-out both; }
.item:nth-child(2) { animation-delay: 100ms; }
.item:nth-child(3) { animation-delay: 200ms; }
```

Or through a variable: `animation-delay: calc(var(--i) * 100ms)` with `style="--i: 2"` in the HTML. A negative delay makes loaders start already "in motion".

## Respect people

For some people movement causes dizziness. They turn on "reduce motion" in the system:

```css
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```

Softer: keep fading, remove flying and zooming.

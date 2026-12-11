For a smooth picture the browser must draw 60 frames a second: 16ms for each. A frame goes through these steps:

1. **Style**: which rules apply;
2. **Layout**: sizes and positions;
3. **Paint**: draw pixels;
4. **Composite**: put the layers together on the graphics card.

| You change | Work to do |
| --- | --- |
| `width`, `top`, `margin`, `font-size` | layout + paint + composite |
| `color`, `background`, `box-shadow` | paint + composite |
| `transform`, `opacity` | **composite only** |

So move with `transform: translate`, not with `left`; resize with `scale`, not with `width`.

## will-change

`will-change: transform` warns the browser in advance, and it puts the element on its own layer. Don't put it everywhere: each layer takes memory. It's a last resort.

## Scroll animations without JavaScript

```css
.progress {
  transform-origin: left;
  animation: grow linear;
  animation-timeline: scroll();
}
@keyframes grow { from { scale: 0 1; } to { scale: 1 1; } }

.photo {
  animation: appear linear both;
  animation-timeline: view();
  animation-range: entry 0% cover 30%;
}
```

`scroll()` ties progress to scrolling: a reading bar. `view()` ties it to the element's passage through the window. Write `animation-timeline` **after** `animation`, which resets it. Chrome and Safari support it; wrap it in `@supports (animation-timeline: scroll())`.

## View transitions

For smooth changes between pages, one rule is enough:

```css
@view-transition { navigation: auto; }
.photo { view-transition-name: hero; }
```

The browser takes a picture of the old page and the new one and makes a smooth change; elements with the same name "fly" from place to place.

"It doesn't work" is always one of a few things. Go down the list.

## The style isn't applied

1. **Is the rule in DevTools → Styles?** No: the file isn't loaded, the selector is wrong, or there's an error above it in the file.
2. **Is it crossed out?** It lost in the cascade. DevTools shows the winner above it.
3. **Is there a warning triangle?** A typo in the property or value.
4. **Is it there, but nothing changes?** The property doesn't work in this situation. DevTools often gives a gray ⓘ hint:

| Doesn't work | Because |
| --- | --- |
| `width` on a `span` | it's inline |
| `z-index` | the element isn't positioned |
| `justify-content`, `gap` | it isn't on the container but on a child |
| `height: 100%` | the parent's height isn't set |
| `margin: 0 auto` | no width, or the element is inline |
| `position: sticky` | no `top`, or an ancestor has `overflow` |
| `text-overflow` | no `overflow: hidden` and `nowrap` |
| `vertical-align` | only for inline elements and table cells |

## The layout is broken

Show all boxes:

```css
* { outline: 1px solid red; }
```

`outline`, not `border`: it doesn't change sizes. Horizontal scrolling? The box sticking out of the screen is the culprit.

Next to a `flex` or `grid` element DevTools has a badge: click it and you'll see the lines and gaps.

## Halve it

Can't find it? Delete half of the CSS. Still broken? The problem is in the remaining half. Repeat. Ten steps will search a thousand lines.

## A minimal example

Copy the problem into an empty page and remove everything extra. You'll often find the reason while doing it, and if not, you've got an ideal question for a colleague.

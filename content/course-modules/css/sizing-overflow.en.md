## How an element gets its size

A block is as **wide** as its parent and as **tall** as its content. Help it rather than force it:

| Property | Means |
| --- | --- |
| `width: 300px` | exactly that, even if the screen is smaller |
| `max-width: 300px` | shrinks on small screens, stops at 300px |
| `min-height: 100px` | grows if there's more text |
| `width: fit-content` | as wide as the content, but not wider than the parent |
| `width: max-content` | the text on one line, however long |
| `width: min-content` | as wide as the longest word |

The classic container:

```css
.container {
  max-width: 1100px;
  margin-inline: auto;
  padding-inline: 16px;
}
```

**Avoid a fixed `height`** for blocks with text: in another language or with a larger font the text won't fit. Use `min-height`.

Priority: `min-width` beats `max-width`, which beats `width`.

## aspect-ratio

```css
.video { width: 100%; aspect-ratio: 16 / 9; }
```

The height follows the width. The page doesn't jump while the video loads.

## When content doesn't fit

| `overflow` | What happens |
| --- | --- |
| `visible` | sticks out (the default) |
| `hidden` | is cut off |
| `auto` | a scrollbar appears only when needed |
| `scroll` | a scrollbar is always there |
| `clip` | is cut off and can't be scrolled even by script |

You can set `overflow-x` and `overflow-y` separately, but if one isn't `visible`, the other `visible` becomes `auto`.

## Where does the horizontal scrollbar come from?

Something is wider than the screen. Usual suspects: a large image (fix: `img { max-width: 100% }`), a fixed width, `width: 100vw` (it includes the vertical scrollbar), a long word or URL (fix: `overflow-wrap: anywhere`). To find it: `* { outline: 1px solid red }`.

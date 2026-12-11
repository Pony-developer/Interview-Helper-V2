Set `color` on `body`, and all the text changes. That's **inheritance**: some properties pass from parent to child.

| Inherited (mostly text) | Not inherited (mostly boxes) |
| --- | --- |
| `color`, `font-*`, `line-height` | `margin`, `padding`, `border` |
| `text-align`, `letter-spacing` | `width`, `height`, `display` |
| `list-style`, `cursor`, `visibility` | `background`, `position` |
| custom properties `--x` | `overflow`, `opacity`* |

\* `opacity` isn't inherited, but a transparent parent makes its whole content transparent.

An inherited value is the **weakest** of all: any rule that matches the element itself beats it, even `*`.

```css
#page { color: red; }
p { color: black; }
```

A paragraph inside `#page` is black. The id doesn't matter: that rule is about `#page`, and the paragraph would only inherit it.

This is also why a link inside a colored box stays blue (the browser has a rule for links), and why inputs and buttons ignore your font. The fix:

```css
a { color: inherit; }
button, input, select, textarea { font: inherit; }
```

## Keywords for any property

| Keyword | Means |
| --- | --- |
| `inherit` | take the parent's value |
| `initial` | the default from the CSS standard |
| `unset` | `inherit` if the property is inherited, otherwise `initial` |
| `revert` | the browser's default stylesheet |
| `revert-layer` | the value from the previous layer |

Careful: `display: initial` is `inline` for **every** element, even `div`. You usually want `revert`.

`all: unset` resets every property at once. It's often used to remove a button's look, but it also removes the focus outline, so put one back.

## One line with an ellipsis

Three properties, all of them needed:

```css
.truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
```

Don't wrap; cut off the extra; draw "…" where it was cut. The element needs a limited width. Inside flex it also needs `min-width: 0` (more on that in the Flexbox module).

## Several lines

```css
.clamp {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}
```

It looks old, but works in all browsers.

## Long words

`overflow-wrap: anywhere` breaks a word only if it doesn't fit. `word-break: break-all` breaks **any** word at the edge, even short ones, so it's rarely what you want.

## white-space

| Value | Spaces | Line breaks in HTML | Wraps |
| --- | --- | --- | --- |
| `normal` | joined into one | ignored | yes |
| `nowrap` | joined | ignored | no |
| `pre` | kept | kept | no |
| `pre-wrap` | kept | kept | yes |
| `pre-line` | joined | kept | yes |

For user comments, where people press Enter, use `pre-wrap` or `pre-line`.

Before truncating, think: is the hidden part important? If so, let the user open it.

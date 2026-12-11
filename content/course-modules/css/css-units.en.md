| Unit | Relative to | Use for |
| --- | --- | --- |
| `px` | nothing, it's fixed | borders, shadows, small details |
| `rem` | the font size of `html` (usually 16px) | font sizes, spacing |
| `em` | the font size of the element | padding that grows with the text |
| `%` | usually the parent's size | widths |
| `vw`, `vh` | 1% of the window's width, height | full-screen blocks |
| `dvh` | like `vh`, but follows the mobile address bar | full-screen blocks on phones |
| `ch` | the width of the character `0` | the width of text: `max-width: 65ch` |
| `fr` | a share of free space, only in Grid | columns |

## rem, em or px?

A user can set a larger font in the browser. `rem` respects that, `px` doesn't. So: **font sizes in `rem`**, thin lines in `px`. `1rem` is 16px by default, so `24px = 1.5rem`.

`em` multiplies: in `font-size` it's relative to the **parent's** font, so nested elements grow like a snowball.

```css
li { font-size: 1.2em; }
```

A list inside a list: 1.2 × 1.2 = 1.44. With `rem` every level is the same.

But `em` is great for padding: `padding: 0.5em 1em` makes a button that scales with its text.

## What is 100% of what?

- `width: 50%`: half of the **parent's content** width.
- `height: 50%`: works only if the parent has a definite height, otherwise it's ignored.
- `padding` and `margin` in %: of the parent's **width**, even the vertical ones.
- `transform: translateX(50%)`: of the element's **own** width.
- `line-height: 150%`: of the font size.

## Functions

```css
.box {
  width: calc(100% - 2rem);
  max-width: min(90%, 600px);
  padding: max(1rem, 3vw);
  font-size: clamp(1rem, 0.8rem + 1vw, 1.5rem);
}
```

`clamp(min, preferred, max)` gives a fluid value with limits. In `calc`, put spaces around `+` and `-`, or it won't work. Trick: `min()` sets a **maximum** (the smaller one wins), and `max()` sets a minimum.

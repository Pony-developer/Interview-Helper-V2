A designer gives you a link to Figma. Where do you start?

## 1. Look at the whole

Open all screens: desktop, phone, states (hover, error, empty). Make a list of what **repeats**: buttons, cards, fields. These will be components.

## 2. Take out the tokens

Colors, font sizes, spacing, radii, shadows go into variables first. In Figma's **Dev Mode** you can see them, along with ready CSS. Don't copy that CSS blindly: it contains fixed `width` and `height` and absolute coordinates that fit only one screen.

## 3. Translate Figma's words

| Figma | CSS |
| --- | --- |
| Auto layout, horizontal | `display: flex; gap` |
| Hug contents | `width: fit-content` |
| Fill container | `flex: 1` or `width: 100%` |
| Fixed | `width: 320px` (more often `max-width`) |
| Wrap | `flex-wrap: wrap` |
| Constraints: center | `margin-inline: auto` |
| Drop shadow X Y Blur Spread | `box-shadow: X Y Blur Spread` |
| Line height 24 for font 16 | `line-height: 1.5` |
| Letter spacing 2% | `letter-spacing: 0.02em` |

## 4. Ask what isn't drawn

- What if the name is very long? If the list is empty?
- What's between 375 and 1440 pixels?
- How does focus look? An error? Loading?
- Is there a dark theme?

## 5. Pixel perfect?

Aim for the right **system** (spacing, sizes, colors) rather than matching every pixel: fonts are drawn differently in each browser. To compare, put the picture of the mockup on the page at half opacity (there are browser extensions for that).

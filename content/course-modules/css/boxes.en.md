Each element is a rectangle made of four layers, from the inside out:

1. **content**: the text or picture;
2. **padding**: space inside, between the content and the border. The background covers it;
3. **border**: the frame;
4. **margin**: space outside, between this box and its neighbors. Always transparent.

```css
.card {
  width: 300px;
  padding: 20px;
  border: 5px solid teal;
  margin: 10px;
}
```

## How wide is it?

By default `width` sets only the **content**. So the card above takes 300 + 20·2 + 5·2 = **350px**, and it overflows a 300px column. That's why almost every project starts with this:

```css
*, *::before, *::after {
  box-sizing: border-box;
}
```

Now `width` includes padding and border: the card is exactly 300px, and 250px is left for the content.

## Shorthands

| Written | Means |
| --- | --- |
| `padding: 10px` | all sides |
| `padding: 10px 20px` | top and bottom, left and right |
| `padding: 1px 2px 3px` | top, sides, bottom |
| `padding: 1px 2px 3px 4px` | clockwise: top, right, bottom, left |

`padding-inline: 20px` is left and right, `padding-block: 10px` top and bottom.

## Margin or padding?

Does the background cover the space? Does a click there count as a click on the element? Then it's padding. Pushing neighbors away? Margin.

`margin: 0 auto` centers a block that has a width: the free space is split between the two sides. Margins can be negative (the box moves or grows out); padding can't.

`outline` looks like a border but takes no space, so it never moves the layout.

## Float

`float: left` pushes an element to the side, and text flows around it, as in a newspaper. Whole sites used to be built on floats; now there are Flexbox and Grid, and float is back at its original job:

```css
.photo {
  float: left;
  margin: 0 16px 8px 0;
  shape-outside: circle();
}
```

`shape-outside` makes the text follow a circle instead of a rectangle.

Float has two side effects:

1. **The parent doesn't notice it.** If everything inside is floated, the parent's height is 0 and its background disappears.
2. **The next blocks crawl under it.** Stop that with `clear: both`.

## The block formatting context

A **BFC** is a region that minds its own business. Inside it:

- floats count toward the height;
- children's margins don't escape;
- the region doesn't overlap floats outside.

What creates a BFC:

- `display: flow-root`, made just for this;
- `overflow: hidden` or `auto` (but may cut something off);
- `float`, `position: absolute` or `fixed`;
- `inline-block`, and flex and grid items.

```css
.parent { display: flow-root; }
```

Before `flow-root` people used the "clearfix" hack; you'll still see it in old code:

```css
.clearfix::after { content: ""; display: block; clear: both; }
```

Interviewers love this question: "The parent has collapsed because its children are floated. Why, and how do you fix it?" Now you know: floats leave the flow; make the parent a BFC.

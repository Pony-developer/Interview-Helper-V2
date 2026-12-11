Two paragraphs, one with `margin-bottom: 30px`, the next with `margin-top: 20px`. The gap between them isn't 50px but **30px**. Vertical margins *collapse*: the bigger one wins.

## When it happens

1. **Neighbors.** The bottom margin of one block and the top margin of the next.
2. **Parent and first (or last) child.** If nothing separates them, the child's margin goes **outside** the parent.
3. **An empty block.** Its own top and bottom margins.

The second case surprises everyone:

```html
<div class="hero">
  <h1>Hello</h1>
</div>
```

```css
.hero { background: gold; }
h1 { margin-top: 40px; }
```

You expect 40px of gold above the heading. Instead the whole gold block moves down by 40px.

## How to stop it

Put something between the parent's edge and the child:

- `padding-top: 1px` or a border on the parent;
- `display: flow-root` on the parent, the cleanest way;
- `display: flex` or `grid` on the parent: flex and grid items never collapse.

## When it never happens

Horizontal margins; flex and grid items; floats; absolutely positioned and inline-block elements.

## Margins with a sign

Two positive: the larger. Two negative: the more negative. One of each: they add up, 30px and -10px give 20px.

## A habit that avoids the problem

Give margins in **one direction** only, or set the space on the parent with `gap`:

```css
.stack { display: flex; flex-direction: column; gap: 16px; }
```

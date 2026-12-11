A media query knows the size of the **window**. But a card doesn't care about the window: it may stand in a narrow sidebar of a wide screen. A **container query** asks about the size of the parent.

```css
.slot { container-type: inline-size; }

.card { display: grid; gap: 12px; }

@container (width >= 400px) {
  .card { grid-template-columns: 120px 1fr; }
}
```

Read: "if the nearest container is at least 400px wide, put the picture and the text side by side". The same card is now a column in the sidebar and a row in the main part.

## Rules

- A container **can't style itself**, only its descendants. That's why there's a wrapper, `.slot`.
- `inline-size` means "ask about width". Such an element no longer takes its width from its content, so it may collapse to zero inside a flex row. Give it `flex: 1` or a width.
- Containers may have names: `container: sidebar / inline-size`, then `@container sidebar (width < 300px)`.

## Container units

`cqi` is 1% of the container's width:

```css
.card h3 { font-size: clamp(1rem, 5cqi, 2rem); }
```

## Which to use?

Page layout (is there a sidebar? how many columns?): **media queries**. A component that lives in different places: **container queries**. They've worked in all browsers since 2023.

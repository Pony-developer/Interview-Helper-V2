## Flexbox

```css
.container {
  display: flex;
  flex-flow: row wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.item { flex: 1 1 200px; align-self: end; margin-left: auto; min-width: 0; }
```

| | Means |
| --- | --- |
| `flex: 1` | an equal share |
| `flex: auto` | by content + a share of the rest |
| `flex: none` | exactly by content |
| `margin-left: auto` | pushes to the end |
| `min-width: 0` | allows shrinking below the content |

## Grid

```css
.container {
  display: grid;
  grid-template-columns: 200px 1fr minmax(0, 2fr);
  grid-template-rows: auto 1fr auto;
  grid-template-areas: "head head head" "side main main" "foot foot foot";
  gap: 16px 24px;
  place-items: center;
}
.item { grid-area: main; }
.item2 { grid-column: 1 / -1; grid-row: span 2; }
```

| | Means |
| --- | --- |
| `repeat(auto-fit, minmax(200px, 1fr))` | responsive with no queries |
| `1 / -1` | from the first line to the last |
| `span 2` | two cells |
| `subgrid` | the parent's lines |

## Alignment

| | main axis / rows | cross axis / columns | both |
| --- | --- | --- | --- |
| flex | `justify-content` | `align-items`, `align-self` | |
| grid: items | `justify-items`, `justify-self` | `align-items`, `align-self` | `place-items`, `place-self` |
| grid: the whole grid | `justify-content` | `align-content` | `place-content` |

## Position

`relative`: from itself. `absolute`: from the nearest positioned. `fixed`: from the window. `sticky`: sticks, needs `top`. `inset: 0`: all four sides.

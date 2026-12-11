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

| | Означає |
| --- | --- |
| `flex: 1` | рівна частка |
| `flex: auto` | за вмістом + частка решти |
| `flex: none` | рівно за вмістом |
| `margin-left: auto` | відсуває в кінець |
| `min-width: 0` | дозволяє стиснутися менше за вміст |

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

| | Означає |
| --- | --- |
| `repeat(auto-fit, minmax(200px, 1fr))` | адаптивно без запитів |
| `1 / -1` | від першої лінії до останньої |
| `span 2` | дві клітинки |
| `subgrid` | лінії батька |

## Вирівнювання

| | головна вісь / рядки | поперечна вісь / колонки | обидва |
| --- | --- | --- | --- |
| flex | `justify-content` | `align-items`, `align-self` | |
| grid: елементи | `justify-items`, `justify-self` | `align-items`, `align-self` | `place-items`, `place-self` |
| grid: уся сітка | `justify-content` | `align-content` | `place-content` |

## Позиціонування

`relative`: від себе. `absolute`: від найближчого позиціонованого. `fixed`: від вікна. `sticky`: прилипає, потрібен `top`. `inset: 0`: усі чотири боки.

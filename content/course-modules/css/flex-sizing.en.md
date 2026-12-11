Each flex item has three size settings:

| Property | Default | Question |
| --- | --- | --- |
| `flex-basis` | `auto` | what size do I start with? |
| `flex-grow` | `0` | how much of the **free** space do I take? |
| `flex-shrink` | `1` | how much do I give up if there's **not enough**? |

The shorthand `flex` sets all three:

| Written | Means |
| --- | --- |
| `flex: 1` | `1 1 0%`: equal shares, the content doesn't matter |
| `flex: auto` | `1 1 auto`: content first, then share the rest |
| `flex: none` | `0 0 auto`: exactly by content, don't stretch or shrink |
| `flex: 0 0 200px` | always 200px |

## How it's calculated

The container is 600px, two items with a basis of 100px, so 400px are free. With `flex-grow: 1` and `3` they get 100px and 300px. The result: 200px and 400px.

So `flex-grow: 3` doesn't mean "three times wider". It means "three times more of the **extra**". For a true 1:3 ratio start from zero: `flex: 1` and `flex: 3`.

## Wrapping

By default items squeeze into one line. `flex-wrap: wrap` moves them to the next:

```css
.cards { display: flex; flex-wrap: wrap; gap: 16px; }
.cards > * { flex: 1 1 200px; }
```

"At least about 200px, grow if there's space, wrap if there isn't": a responsive grid with no media queries. The flaw: a lone last card stretches to the full width. Grid solves that.

## The min-width: 0 trap

A flex item **doesn't shrink below its content**, because its `min-width` is `auto`. So a long word or a table blows up the layout and the ellipsis doesn't work.

```css
.content { flex: 1; min-width: 0; }
```

Remember this one: it's the most frequent flex bug in real life.

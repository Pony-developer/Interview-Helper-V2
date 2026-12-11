## Vertical rhythm

Choose a base line height, say 24px, and make every vertical distance a multiple of it: margins, headings' line heights, images. The text then lies on an even grid, and the page looks calm.

```css
body { font-size: 16px; line-height: 24px; }
h2 { font-size: 28px; line-height: 48px; margin: 48px 0 0; }
p { margin: 0 0 24px; }
```

## Drop caps and quotes

```css
.article > p:first-of-type::first-letter {
  float: left;
  font-size: 3.2em;
  line-height: 1;
  margin: 4px 8px 0 0;
}
.pull {
  font-size: 1.5em;
  font-style: italic;
  border-block: 2px solid;
  padding-block: 12px;
}
```

`::first-letter` styles the first letter; floated, it becomes a classic drop cap. New: `initial-letter: 3` does the same and aligns the letter to three lines, but not everywhere yet.

## Fine adjustments

| Property | For |
| --- | --- |
| `font-variant-numeric: tabular-nums` | equal digits in tables |
| `font-variant-numeric: oldstyle-nums` | digits that fit into lowercase text |
| `font-variant-caps: small-caps` | small capitals |
| `font-feature-settings: "liga" 0` | turn off ligatures in a code font |
| `text-decoration-thickness`, `text-underline-offset` | a neat underline |
| `text-wrap: pretty` | no lonely word at the end of a paragraph |
| `hanging-punctuation: first` | quotes hang outside the text (Safari) |

## Variable fonts

One file with all weights and widths, controlled by axes:

```css
h1 { font-weight: 720; font-stretch: 85%; }
.x { font-variation-settings: "wght" 650, "opsz" 32; }
```

Weights like 720 are possible, and transitions between them can be animated.

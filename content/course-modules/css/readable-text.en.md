Four settings make text pleasant to read:

```css
article {
  font-size: 1.125rem;
  line-height: 1.6;
  max-width: 65ch;
}
h1 { line-height: 1.1; text-wrap: balance; }
```

1. **Size**: 16–20px for the main text.
2. **Line height**: 1.4–1.7 for paragraphs, 1.1–1.25 for headings. Write it **without a unit**: `1.5` is multiplied by each element's own font size. `1.5em` is calculated once and inherited as a fixed number of pixels, so a large heading gets squashed lines.
3. **Line length**: 45–75 characters. That's what `max-width: 65ch` is for.
4. **Contrast** of at least 4.5:1.

## Useful properties

| Property | For |
| --- | --- |
| `text-align: center` / `start` / `justify` | alignment; avoid `justify`, it leaves holes |
| `letter-spacing: 0.05em` | space between letters, good for CAPITALS |
| `text-transform: uppercase` | capitals; the HTML stays normal |
| `text-decoration: underline 2px` | lines; `text-underline-offset: 4px` moves them |
| `text-indent: 2em` | the first line's indent |
| `text-wrap: balance` | heading lines of similar length |
| `text-wrap: pretty` | no lonely word on the last line of a paragraph |
| `hyphens: auto` | hyphenation; needs `lang` in the HTML |

## Links in text

Don't remove the underline from links inside paragraphs: color alone isn't enough for people who don't see colors well.

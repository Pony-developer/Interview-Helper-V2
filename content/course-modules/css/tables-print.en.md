## Tables

```css
table { border-collapse: collapse; width: 100%; }
th, td { padding: 8px 12px; border-bottom: 1px solid silver; text-align: start; }
tbody tr:hover { background: lavender; }
td.num { text-align: end; font-variant-numeric: tabular-nums; }
th { position: sticky; top: 0; background: white; }
```

- `border-collapse: collapse` joins double borders into one.
- Column widths depend on the content. `table-layout: fixed` takes them from the first row instead: faster and predictable, and the ellipsis starts to work.
- Numbers go to the right, with equal digits.

A wide table on a phone: let it scroll in its own block.

```css
.table-wrap { overflow-x: auto; }
```

## Print

People print tickets, invoices and reports.

```css
@media print {
  nav, .ads, button { display: none; }
  body { color: black; background: white; font-size: 12pt; }
  a[href^="http"]::after { content: " (" attr(href) ")"; }
  h2 { break-after: avoid; }
  .invoice { break-inside: avoid; }
}
@page { size: A4; margin: 2cm; }
```

- Hide everything that's useless on paper.
- `break-inside: avoid` doesn't split a block between pages; `break-before: page` starts a new one.
- Browsers don't print backgrounds by default; if a background is important, `print-color-adjust: exact`.
- To check: DevTools → Rendering → Emulate CSS media type: print.

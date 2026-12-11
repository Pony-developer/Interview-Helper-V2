## Таблиці

```css
table { border-collapse: collapse; width: 100%; }
th, td { padding: 8px 12px; border-bottom: 1px solid silver; text-align: start; }
tbody tr:hover { background: lavender; }
td.num { text-align: end; font-variant-numeric: tabular-nums; }
th { position: sticky; top: 0; background: white; }
```

- `border-collapse: collapse` зливає подвійні рамки в одну.
- Ширина колонок залежить від вмісту. `table-layout: fixed` бере її з першого рядка: швидше, передбачувано, і працюють три крапки.
- Числа — праворуч, з однаковими цифрами.

Широка таблиця на телефоні: нехай прокручується у своєму блоці.

```css
.table-wrap { overflow-x: auto; }
```

## Друк

Люди друкують квитки, рахунки та звіти.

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

- Ховайте все, що на папері зайве.
- `break-inside: avoid` не розриває блок між сторінками; `break-before: page` починає нову.
- Тло браузери типово не друкують; якщо воно важливе — `print-color-adjust: exact`.
- Перевірити: DevTools → Rendering → Emulate CSS media type: print.

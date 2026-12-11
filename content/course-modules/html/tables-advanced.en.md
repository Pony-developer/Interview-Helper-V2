## colspan and rowspan

```html
<table>
  <tr>
    <th></th>
    <th colspan="2">Weekdays</th>
  </tr>
  <tr>
    <th rowspan="2">Morning</th>
    <td>9:00</td><td>10:00</td>
  </tr>
  <tr>
    <!-- the first cell is taken from above -->
    <td>11:00</td><td>12:00</td>
  </tr>
</table>
```

- `colspan="2"`: a cell takes two columns → **one cell fewer** in this row.
- `rowspan="2"`: a cell takes two rows → **one cell fewer in the next row**.

Draw the table on paper and count: every row must give the same number of columns.

## Header groups

`scope="colgroup"` is a header above several columns, `scope="rowgroup"` is for several rows (a separate `tbody` for each group). In really complex tables cells list their headers: `<td headers="name year">`. Better split such a table in two.

## Columns

```html
<table>
  <caption>Prices</caption>
  <colgroup>
    <col>
    <col span="2" class="money">
  </colgroup>
  …
```

`<col>` sets the width, background and border of a whole column. Text can't be aligned with it.

## On a phone

Wrap a wide table in a block with scrolling. So that it can be scrolled from the keyboard, the block needs focus and a name:

```html
<div role="region" aria-label="Prices" tabindex="0" style="overflow-x: auto">
  <table>…</table>
</div>
```

## Obsolete

`border`, `cellpadding`, `width`, `align`, `bgcolor` on tables are CSS now. They're still alive in HTML emails.

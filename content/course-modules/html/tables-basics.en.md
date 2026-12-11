A table is for data that have **rows and columns**: prices, results, schedules. Not for layout.

```html
<table>
  <caption>Planets</caption>
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col">Moons</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Earth</th>
      <td>1</td>
    </tr>
    <tr>
      <th scope="row">Mars</th>
      <td>2</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <th scope="row">Total</th>
      <td>3</td>
    </tr>
  </tfoot>
</table>
```

| Tag | What it is |
| --- | --- |
| `tr` | a row |
| `td` | a cell with data |
| `th` | a header cell |
| `caption` | the table's name; the first child of `table` |
| `thead`, `tbody`, `tfoot` | parts: the header, the data, the totals |

## Why th and scope

A sighted person looks up at the header of the column. A screen reader does it instead of a blind one: in the cell "2" it says "Mars, Moons, 2". For that it must know which cells are headers and what they head: `scope="col"` is a column, `scope="row"` is a row.

## Rules

- The number of cells in every row must be the same.
- An empty cell is an empty `<td></td>`, not a missing one.
- If you omit `tbody`, the browser adds it: that's why the CSS `table > tr` doesn't work.

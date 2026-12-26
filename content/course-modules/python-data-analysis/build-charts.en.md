Build three charts with Matplotlib. You won't see the picture here: the checks read what's drawn from the `Axes` object. Copy the finished code to your computer and look at it.

- `bar_chart(totals, title, label)`: horizontal bars for a Series, the **largest at the top** (`barh` draws from the bottom up), the title, `label` as the name of the x axis, which starts from 0. Put the number at each bar: `ax.bar_label` does it;
- `line_chart(table, title)`: a line for each column of the table with its name as the `label`, and a legend;
- `histogram(values, edges, title)`: a histogram with the given edges. Values above the last edge don't get into it. Don't hide this: if there are any, add a text such as `"2 more above 15"` with `ax.text`. With `transform=ax.transAxes` the coordinates go from 0 to 1.

Each function creates its own figure and returns `ax`.

## Expected output

```text
['Lviv', 'Odesa', 'Dnipro', 'Kyiv'] [40, 65, 80, 120]
title: Kyiv orders the most | x: orders
starts from zero: True
numbers on the bars: ['40', '65', '80', '120']
['right', 'wrong'] ['right', 'wrong']
bars: [4, 1, 2] | note: 2 more above 15
charts are independent: 3
```

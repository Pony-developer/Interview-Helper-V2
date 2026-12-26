A chart is worth making for one of two reasons: to notice something yourself, or to show it to others. For yourself make dozens, quickly and without decoration. For others make one, and work on it.

## Which chart

| Question | Chart |
| --- | --- |
| how does it change over time | a line |
| which category is larger | bars, sorted |
| how are the values distributed | a histogram, a box plot |
| are two numbers related | a scatter plot |
| what does a whole consist of | bars again; a pie only for 2–3 parts |

If the answer is one number, write the number. If the exact values matter, make a table.

## Matplotlib

The main Python library for charts is **Matplotlib**; pandas and seaborn draw with it as well. There are two objects to know: a **figure** is the whole picture, and **axes** are one chart in it.

```python
import matplotlib.pyplot as plt

months = ["Jan", "Feb", "Mar", "Apr"]
fig, ax = plt.subplots(figsize=(6, 4))
ax.plot(months, [120, 135, 150, 210], marker="o", label="2026")
ax.plot(months, [100, 105, 118, 130], color="gray", label="2025")
ax.set_title("In April we got 60% more tickets than a year ago")
ax.set_ylabel("tickets per day")
ax.legend()
fig.savefig("tickets.png", dpi=150, bbox_inches="tight")
plt.close(fig)
```

In a notebook the chart appears by itself, and in a script `plt.show()` opens a window. On a server there's no screen, so charts are saved with `savefig`. If you create many figures in a loop, close each one, otherwise memory runs out.

(The programs in this course show only text, so run this one on your computer to see the picture.)

## Straight from pandas

For a quick look one line is enough:

```python
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("tickets.csv", parse_dates=["opened"])

df["minutes"].plot.hist(bins=50)
df.groupby("city").size().sort_values().plot.barh()
df.resample("W", on="opened").size().plot()
df.plot.scatter(x="words", y="minutes", alpha=0.3)
```

`alpha` makes points transparent, so that it's visible where there are many of them.

## A histogram depends on the bins

```python
import numpy as np

minutes = np.array([1, 2, 2, 3, 3, 3, 4, 21, 22, 22, 23, 24])
for bins in ([0, 30], [0, 10, 20, 30], [0, 2, 4, 6, 8, 10, 20, 22, 24, 26]):
    counts, edges = np.histogram(minutes, bins=bins)
    print(edges, "->", counts)
```

```text
[ 0 30] -> [12]
[ 0 10 20 30] -> [7 0 5]
[ 0  2  4  6  8 10 20 22 24 26] -> [1 5 1 0 0 0 1 3 1]
```

With one wide bin two groups look like a single one. Try several numbers of bins before you draw a conclusion.

## Honest and clear

- **Bars start from zero.** We compare their lengths. A line may start elsewhere, if the scale is visible.
- **The title says the conclusion**, not the names of the columns: not "Tickets by month", but "In April tickets grew by 60%".
- **Units** are on the axes: minutes, thousands of hryvnias, per cent.
- **Sort** the bars by value, if the categories have no order of their own.
- **Few colours.** One bright one for what matters, gray for the rest. About 1 man in 12 distinguishes red and green badly, so don't rely on colour alone.
- **Show the uncertainty.** If a bar rests on 10 rows, write it, or draw an interval.
- **Remove what's extra**: three-dimensional effects, a thick grid, a legend for a single line.

## Check yourself

Show the chart to a colleague for five seconds and ask what it says. If they name something other than your conclusion, change the chart, not the colleague.

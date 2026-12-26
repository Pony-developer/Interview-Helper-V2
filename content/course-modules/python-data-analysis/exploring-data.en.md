**Exploratory data analysis** (EDA) is a conversation with the data: a question, a table or a chart, the next question. It comes before a model, because a model will learn everything that's in the data, including the mistakes.

## Start with the question

"Let's look at the data" has no end. Write down the decision that depends on the analysis: "should we answer simple tickets automatically?" Then the questions follow: how many simple ones are there, what are they about, how much time do they take?

Then go in this order:

1. What is one row, and which period and which users does the table cover?
2. Each column separately.
3. Pairs of columns, above all with the target.
4. Changes in time.
5. Strange things: look at **individual rows**.

## One column

Don't stop at the mean. Three quite different sets can have the same one:

```python
import numpy as np
import pandas as pd

sets = {
    "even": pd.Series([8, 9, 10, 10, 11, 12]),
    "two groups": pd.Series([1, 1, 2, 18, 19, 19]),
    "one giant": pd.Series([1, 1, 1, 1, 1, 55]),
}
for name, s in sets.items():
    bar = np.histogram(s, bins=[0, 5, 10, 15, 20, 60])[0]
    print(f"{name:10} mean {s.mean():.0f}  median {s.median():.0f}  std {s.std():.0f}  histogram {bar}")
```

```text
even       mean 10  median 10  std 1  histogram [0 2 4 0 0]
two groups mean 10  median 10  std 10  histogram [3 0 0 3 0]
one giant  mean 10  median 1  std 22  histogram [5 0 0 0 1]
```

- For **numbers**: `describe()`, the median and percentiles, a histogram. A long tail? Try a logarithm.
- For **categories**: `value_counts(normalize=True)`. How many are there, and how rare are the rarest?
- For **text**: lengths, the most frequent beginnings, a dozen random examples read by eye.

If you predict a category, begin with the share of each class. If 95% of the tickets are "not urgent", a model that always says "not urgent" already has an accuracy of 95%.

## Two columns

| Columns | Tool |
| --- | --- |
| number and number | a scatter plot, `df.corr(method="spearman")` |
| category and number | `groupby` with the median and the size, box plots |
| category and category | `crosstab(normalize="index")` |

```python
import pandas as pd

df = pd.DataFrame({
    "words": [5, 8, 12, 20, 45, 60, 150, 400],
    "minutes": [2, 2, 3, 4, 9, 10, 25, 200],
    "ticket_id": [71, 12, 55, 38, 90, 27, 64, 49],
})
print(df.corr(method="spearman").round(2)["minutes"])
bins = pd.cut(df["words"], [0, 10, 50, 1000], labels=["short", "middle", "long"])
print(df.groupby(bins, observed=True)["minutes"].agg(["size", "median"]))
```

```text
words        0.99
minutes      1.00
ticket_id    0.07
Name: minutes, dtype: float64
        size  median
words               
short      2     2.0
middle     3     4.0
long       3    25.0
```

The Spearman correlation compares ranks, so one giant value doesn't spoil it. `pd.cut` turns a number into intervals, and then a curved relation becomes visible too.

A correlation isn't a cause. Longer tickets take more time to answer, but maybe it's because complicated problems need more words.

## Hidden groups

The most dangerous trap is **Simpson's paradox**. The total says one thing, and every group says the opposite:

```python
import pandas as pd

df = pd.DataFrame({
    "team": ["new", "new", "old", "old"],
    "kind": ["simple", "hard", "simple", "hard"],
    "tickets": [20, 80, 90, 10],
    "solved": [19, 48, 81, 5],
})
total = df.groupby("team")[["tickets", "solved"]].sum()
print((total["solved"] / total["tickets"]).to_dict())
print(df.assign(share=(df["solved"] / df["tickets"]).round(2)).pivot(index="kind", columns="team", values="share"))
```

```text
{'new': 0.67, 'old': 0.86}
team     new  old
kind             
hard    0.60  0.5
simple  0.95  0.9
```

The new team is better with simple tickets **and** with hard ones. It loses overall only because it got four times as many hard ones as simple ones. Before you compare groups, ask whether they were given the same work.

## Look at the rows

Numbers show where to look, and the reason is found by reading. Take 20 random rows, `df.sample(20, random_state=0)`, the 20 largest values, and 20 of the model's mistakes. Half an hour of reading often gives more than a day of charts.

## Write down what you've found

Finish with a few sentences: what you've learned, how sure you are, what isn't known, and what to do next. Remember also that you've looked at the data in dozens of ways, and something unusual will always turn up by chance. EDA gives **hypotheses**; check them on other data or with an experiment.

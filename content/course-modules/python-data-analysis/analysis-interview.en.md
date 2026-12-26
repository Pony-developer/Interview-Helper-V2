At an interview about data there are usually three kinds of tasks: a small table and a question, "what would you do if…", and a story about your own project. In all of them they look at how you think, not at how many methods you remember.

## Before writing code

Ask, even if the task looks clear:

- What is one row? Can the key be repeated?
- Can there be gaps, and what do they mean?
- How large is the table?
- What will be done with the result?

Then say your plan in two sentences, and only then write.

## Questions about pandas

**What's the difference between `loc` and `iloc`?** Labels and positions. A slice in `loc` includes its end.

**`merge`, `join`, `concat`?** `merge` joins by columns, `join` by the index, `concat` puts tables one below another or side by side.

**`agg`, `transform`, `apply` after `groupby`?** `agg` gives a row for a group, `transform` a value for each row of the original table, `apply` runs any function and is the slowest.

**What is copy-on-write?** In pandas 3 every selection behaves as an independent copy, and the memory is really copied only when something is changed. So changing a selection never changes the original.

**Why is `apply(axis=1)` slow?** It's a Python loop which creates a Series for each row.

## The classic: the second highest salary

```python
import pandas as pd

df = pd.DataFrame({"name": ["A", "B", "C", "D", "E"], "team": ["x", "x", "x", "y", "y"], "salary": [90, 90, 70, 50, None]})
print("second highest:", df["salary"].drop_duplicates().nlargest(2).iloc[-1])

rank = df.groupby("team")["salary"].rank(method="dense", ascending=False)
print(df[rank == 2])
```

```text
second highest: 70.0
  name team  salary
2    C    x    70.0
```

The trap here is equal salaries: `sort_values().iloc[1]` would give 90 again. And in the team `y` there's no second one: say what your answer will be then.

## "What would you do if…"

**The number of orders fell by 30% yesterday.** Go from the simplest: is the data complete, did the whole file arrive? Has the way of counting changed? Is it a holiday, how was it a week and a year ago? Then divide: by country, device, channel. Has everything fallen, or one part? At the end tell what's known and what isn't.

**Half of the values in a column are missing.** Why? Since when? For whom? Only then decide: drop the column, fill it, or add a flag.

**The model is excellent in tests and bad in production.** Look for a leak, compare the inputs in training and in production, check whether the code that prepares features is the same in both places.

**Two reports give different numbers.** Take one day and one customer, and compare row by row. Usually the time zone, the filter of statuses or multiplied rows after a join turn out to be different.

## About your project

Tell it as a short story: what decision was needed, which data there was, what was wrong with it, what you did, what came out **in numbers**, and what you'd do differently. "I cleaned the data" says nothing. "12% of the tickets were copies, after removing them the accuracy fell from 95 to 88%, and that was the real one" says everything.

The final project of this course suits well for such a story. Take open data on a subject you like, go the whole way from a raw file to a set with checks, and put the code and a description on GitHub.

Next on the path is machine learning: you've prepared the data, and now a model will learn from it.

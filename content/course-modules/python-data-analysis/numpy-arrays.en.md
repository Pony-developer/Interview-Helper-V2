Before a model sees data, somebody has to load it, clean it, join it and check it. This takes most of the time in real projects, and most failures of models come from here too. This course is about that work.

The tools are built like floors: **NumPy** stores numbers and computes quickly, **pandas** adds names of columns, text, dates and tables on top of it, and libraries for charts and machine learning accept both. We start from the ground floor.

## An array

A Python list holds references to any objects. A NumPy **array** holds values of one type side by side in memory. So it's compact and fast.

```python
import numpy as np

prices = np.array([10.5, 3.0, 7.25])
table = np.array([[1, 2, 3], [4, 5, 6]])
print(prices.dtype, prices.shape, table.dtype, table.shape, table.size)
print(np.zeros((2, 3)), np.arange(0, 10, 3), np.linspace(0, 1, 5))
```

```text
float64 (3,) int32 (2, 3) 6
[[0. 0. 0.]
 [0. 0. 0.]] [0 3 6 9] [0.   0.25 0.5  0.75 1.  ]
```

The **shape** is a tuple: `(2, 3)` means 2 rows and 3 columns.

(Python runs right in your browser here, and in the browser the default integer type is `int32`. On your computer you'll see `int64`.)

## The type matters

`dtype` is chosen by the data, and it decides what fits in:

```python
import numpy as np

print(np.array([1, 2, 3.5]).dtype)               # everything becomes float
a = np.array([1, 2, 3])
a[0] = 9.99                                      # an int array cuts the fraction off
print(a)
print(np.array([250], dtype=np.uint8) + np.array([10], dtype=np.uint8))
print(np.array([1, 2, 3]).astype("float32").nbytes, "bytes instead of", np.array([1.0, 2, 3]).nbytes)
```

```text
float64
[9 2 3]
[4]
12 bytes instead of 24
```

Two silent traps are here: the fraction is lost, and small integers wrap around. `float32` saves half of the memory, and it's what models usually work with.

## Selecting

Rows and columns are separated by a comma, and slices work as in lists:

```python
import numpy as np

t = np.array([[10, 11, 12, 13], [20, 21, 22, 23], [30, 31, 32, 33]])
print(t[1, 2], t[1], t[:, 0])
print(t[:2, 1:3])
print(t[[2, 0]])                 # rows by their numbers, in this order
```

```text
22 [20 21 22 23] [10 20 30]
[[11 12]
 [21 22]]
[[30 31 32 33]
 [10 11 12 13]]
```

A **boolean mask** selects by a condition. It's the most used trick in data analysis, and pandas works the same way:

```python
import numpy as np

age = np.array([17, 25, 41, 16, 68])
mask = age >= 18
print(mask)
print(age[mask], mask.sum(), mask.mean())
print(age[(age >= 18) & (age < 65)])
```

```text
[False  True  True False  True]
[25 41 68] 3 0.6
[25 41]
```

`True` counts as 1, so `mask.sum()` is "how many" and `mask.mean()` is "which share". Conditions are joined with `&`, `|` and `~`, and each one needs brackets.

## A view or a copy

A slice doesn't copy anything: it's a **view** of the same memory. Selecting by a mask or by a list makes a copy.

```python
import numpy as np

a = np.arange(6)
part = a[1:4]
part[0] = 100
print("after changing a slice:", a)

chosen = a[a > 3]
chosen[0] = -1
print("after changing a selection:", a)
```

```text
after changing a slice: [  0 100   2   3   4   5]
after changing a selection: [  0 100   2   3   4   5]
```

If a function gets an array and changes it, the caller's data changes too. Make a `.copy()` when you aren't sure.

## Missing values

In float arrays "no value" is `np.nan`. It spreads through calculations and isn't equal even to itself:

```python
import numpy as np

x = np.array([4.0, np.nan, 8.0])
print(x.mean(), np.nanmean(x), np.nan == np.nan, np.isnan(x))
```

```text
nan 6.0 False [False  True False]
```

There's no `nan` for integers. Files often use a special number instead, such as -999 or 0. If you don't replace it, it quietly spoils every mean.

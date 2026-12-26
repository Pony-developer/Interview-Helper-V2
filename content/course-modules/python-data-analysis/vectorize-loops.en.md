Four functions are usually written with a loop. Write them without one, and without list comprehensions either.

- `totals(prices, quantities)`: price times quantity, with 10% off for lines of 10 pieces or more;
- `moving_average(x, n)`: the means of every `n` neighbours. `np.lib.stride_tricks.sliding_window_view(x, n)` gives them as rows; a cumulative sum works too;
- `age_group(ages)`: `"child"` below 18, `"adult"` from 18 to 64, `"senior"` from 65;
- `one_hot(classes, count)`: a matrix of integers with a single 1 in every row, in the column of the class. Models take categories in this form. Hint: what does `np.eye(3)[[2, 0]]` give?

The checks compare the first two with ordinary loops on 5000 random numbers.

## Expected output

```text
[ 10.   22.5 108. ]
[1.5 2.5 3.5 7. ]
['child', 'child', 'adult', 'adult', 'senior', 'senior']
[[0 0 1]
 [1 0 0]
 [0 1 0]
 [0 0 1]]
totals agree: True
averages agree: True
shapes: (4994,) (5000, 30) True
```

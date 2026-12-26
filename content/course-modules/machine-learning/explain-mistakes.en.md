A model that predicts who will leave is good overall. Find out what it relies on, where it fails, and whether its probabilities are honest.

- `importance(model, X, y, repeats, seed)`: for each column shuffle its values `repeats` times (one generator `np.random.default_rng(seed)` for everything) and find by how much `model.score(X, y)` falls on average. Return a dictionary, the largest drop first. Don't change the given table;
- `by_group(groups, y, answers)`: a table with the columns `rows` and `accuracy` (2 digits) for each group. `groups` is a Series with the same rows as `y`, but its index doesn't start from 0;
- `weak_places(table, gap)`: names of the groups with an accuracy lower than the overall one by more than `gap`. Compute the overall one from the table, remembering that the groups differ in size;
- `calibration(y, chance, parts)`: divide the chances into `parts` equal intervals from 0 to 1. For each non-empty one: `rows`, `promised` (the mean chance) and `happened` (the share of class 1), 2 digits. The rows are numbered from 0;
- `calibration_error(y, chance, parts)`: the mean of `|promised − happened|` over the intervals, weighted by the number of rows, computed from unrounded values.

There's a city in the data where everything is the other way round. The overall accuracy says nothing about it.

## Expected output

```text
order: ['silent', 'tickets', 'shoe'] | useless: True | silence matters most: True
the table is untouched: True
       rows  accuracy
city                 
Kyiv    240      0.80
Lviv    125      0.76
Odesa    35      0.54
weak places: ['Odesa']
   rows  promised  happened
0  4869      0.12      0.13
1  5104      0.38      0.37
2  5040      0.63      0.64
3  4987      0.87      0.87
honest: True | too confident: True
```

Two models answered questions of two levels. By the total A wins by far. Check whether that's fair.

- `overall(df)`: a dictionary from a model to its share of right answers;
- `by_level(df)`: a table with levels in the rows and models in the columns, the share of right answers in each cell;
- `mix(df)`: a table with models in the rows and levels in the columns: which share of the model's questions was of this level. Each row sums to 1;
- `adjusted(df)`: which share each model would have if both had the **same mix** of levels, the one of the whole table. Multiply the shares by level by the weights of the levels, and add them up;
- `better_everywhere(df)`: the name of the model that's better in every level, or `None`.

Round all the shares to 3 digits. In `adjusted` you may use the rounded values from `by_level`.

## Expected output

```text
overall: {'A': 0.84, 'B': 0.53}
model    A      B
level            
easy   0.9  0.950
hard   0.3  0.425
mix of levels:
level  easy  hard
model            
A       0.9   0.1
B       0.2   0.8
adjusted: {'A': 0.63, 'B': 0.714}
better in every level: B
```

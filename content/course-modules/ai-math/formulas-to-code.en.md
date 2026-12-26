Turn five formulas into Python, using only the standard library. Each function has its formula in a comment.

- `mean_squared_error(y, p)`: `1/n · Σᵢ (yᵢ − pᵢ)²`;
- `weighted_average(x, w)`: `Σᵢ wᵢxᵢ / Σᵢ wᵢ`;
- `largest_error(y, p)`: `maxᵢ |yᵢ − pᵢ|`, where `|a|` is the absolute value;
- `log_likelihood(p)`: `log Πᵢ pᵢ`. It must also work for a thousand probabilities, whose product is rounded to zero, so rewrite the formula first;
- `argmax(x)`: the **position** of the largest value, counted from 0; the first one if there are several.

## Expected output

```text
1.3125
92.5
2.0
-2.3026
-2302.59
1 1 1
```

To train a model means to change its weights so that the error decreases. The **derivative** says which way to turn each weight, and how strongly the error reacts.

## The slope

Take a function and move x a little. The derivative is how many times larger the change of f is than the change of x, for a very small step:

```text
f'(x) = df/dx ≈ ( f(x + h) − f(x) ) / h        for a very small h
```

```python
def f(x):
    return x ** 2

for h in (1, 0.1, 0.001):
    print(h, round((f(3 + h) - f(3)) / h, 4))
```

```text
1 7.0
0.1 6.1
0.001 6.001
```

The smaller the step, the closer to 6. That's the exact derivative of x² at the point 3. On a graph it's the slope of the line that touches the curve.

| f'(x) | The function near x |
| --- | --- |
| positive | grows |
| negative | falls |
| zero | flat: a minimum, a maximum or a plateau |

## Rules

Nobody computes limits by hand. A handful of rules is enough:

| Function | Derivative |
| --- | --- |
| a constant | `0` |
| `xⁿ` | `n·xⁿ⁻¹` |
| `eˣ` | `eˣ` |
| `log x` | `1/x` |
| `c·f` | `c·f'` |
| `f + g` | `f' + g'` |
| `f·g` | `f'·g + f·g'` |

So for `x²` it's `2x`, and at 3 it's 6. For `3x² − 12x + 5` it's `6x − 12`.

## Finding a minimum

At the bottom of a valley the slope is zero. For `3x² − 12x + 5` the equation `6x − 12 = 0` gives x = 2.

For a neural network such an equation can't be solved. But we can walk: look at the slope and make a step **against** it.

```python
def slope(x):
    return 6 * x - 12

x = 0.0
for step in range(5):
    x = x - 0.1 * slope(x)
    print(step + 1, round(x, 4))
```

```text
1 1.2
2 1.68
3 1.872
4 1.9488
5 1.9795
```

If the slope is negative, x increases; if it's positive, x decreases. Either way we go down. You've just seen **gradient descent**, the method that trains all neural networks.

## Functions of neural networks

```python
import numpy as np

x = np.array([-5.0, -1.0, 0.0, 1.0, 5.0])
sigmoid = 1 / (1 + np.exp(-x))
print("sigmoid ", sigmoid.round(3))
print("its slope", (sigmoid * (1 - sigmoid)).round(3))
print("relu    ", np.maximum(0, x))
print("its slope", (x > 0).astype(int))
```

```text
sigmoid  [0.007 0.269 0.5   0.731 0.993]
its slope [0.007 0.197 0.25  0.197 0.007]
relu     [0. 0. 0. 1. 5.]
its slope [0 0 0 1 1]
```

The **sigmoid** squeezes any number into the range from 0 to 1, and its derivative is `σ(x)·(1 − σ(x))`. Far from zero it's flat, so the slope there is almost 0 and learning nearly stops. **ReLU** has the slope 1 for all positive numbers. That's one of the reasons why it replaced the sigmoid inside networks.

## A numerical check

A computer can estimate any derivative. The two-sided formula is much more accurate:

```python
import math

def one_sided(f, x, h):
    return (f(x + h) - f(x)) / h

def two_sided(f, x, h):
    return (f(x + h) - f(x - h)) / (2 * h)

exact = math.exp(1)
for h in (1e-2, 1e-5, 1e-13):
    print(h, f"{abs(one_sided(math.exp, 1, h) - exact):.0e}", f"{abs(two_sided(math.exp, 1, h) - exact):.0e}")
```

```text
0.01 1e-02 5e-05
1e-05 1e-05 6e-11
1e-13 5e-04 5e-04
```

Too small a step is bad as well: the difference of two nearly equal numbers is lost in rounding. About `1e-5` is a good choice.

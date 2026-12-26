You don't need to prove theorems to build AI. You need to **read** the formulas in papers and documentation, and to know what happens when a library computes them. This course is made for that: each formula comes with the Python code that does the same.

## Which mathematics, and what for

| Part | Where you meet it |
| --- | --- |
| Linear algebra | embeddings, every layer of a neural network, attention |
| Calculus | training: which way to change millions of weights |
| Probability | a model's output, sampling, temperature, classification |
| Statistics | is the new version really better, or was it luck? |
| Information theory | the loss function of every language model |
| Optimization | gradient descent, learning rate, Adam |

## A formula is a short program

Here is the mean squared error, the most common way to measure how wrong predictions are:

```text
MSE = 1/n · Σᵢ (yᵢ − ŷᵢ)²
```

Read it from the inside: take the difference for each example `i`, square it, add everything up, divide by the number of examples.

```python
y = [3.0, 5.0, 2.0]          # the truth
y_hat = [2.5, 5.0, 4.0]      # predictions, "y with a hat"

n = len(y)
mse = 1 / n * sum((y[i] - y_hat[i]) ** 2 for i in range(n))
print(mse)
```

```text
1.4166666666666665
```

## The vocabulary

| Symbol | Meaning | Python |
| --- | --- | --- |
| `xᵢ` | element number i | `x[i]` |
| `Σᵢ xᵢ` | sum over all i | `sum(x)` |
| `Πᵢ xᵢ` | product over all i | `math.prod(x)` |
| `ŷ` | an estimate or a prediction | `y_hat` |
| `x̄` | the mean of x | `sum(x) / len(x)` |
| `maxᵢ xᵢ` | the largest **value** | `max(x)` |
| `argmaxᵢ xᵢ` | the **position** of the largest value | `x.index(max(x))` |
| `x ∈ S` | x belongs to S | `x in S` |
| `ℝ³` | all vectors of three real numbers | an array of shape `(3,)` |
| `f: ℝ³ → ℝ` | f takes a vector, returns a number | `def f(x) -> float` |
| `θ, w` | the parameters (weights) of a model | `weights` |
| `≈`, `∝` | about equal; proportional to | |

Mathematicians count from 1 and Python from 0, so `x₁` is `x[0]`. A small letter `x` usually means a vector or a number, and a capital `X` a matrix.

`max` and `argmax` are easy to confuse. A model that chooses the next token takes the `argmax`: not the highest probability, but the token that has it.

## Exponent and logarithm

Two functions appear everywhere:

```python
import math

print(math.exp(0), math.exp(1), math.log(math.e))
print(math.log(8 * 4), math.log(8) + math.log(4))

probabilities = [0.1] * 400
print(math.prod(probabilities))
print(sum(math.log(p) for p in probabilities))
```

```text
1.0 2.718281828459045 1.0
3.4657359027997265 3.465735902799726
0.0
-921.0340371976182
```

- `exp(x) = eˣ` turns any number into a positive one and grows very fast;
- `log` undoes it: `log(eˣ) = x`. In this field `log` without a base means the natural logarithm, base e = 2.718…;
- `log(a·b) = log a + log b`: a logarithm turns a product into a sum.

The last lines show why the second matters. The probability of a text is a product of hundreds of small numbers, and a computer rounds it to zero. The sum of logarithms stays an ordinary number. So models work with **log probabilities**, and you'll see `logprobs` in many APIs.

## How to approach a scary formula

1. Name each letter, and write down its **shape**: a number, a vector or a matrix.
2. Find the innermost operation and go outwards.
3. Put in small numbers, and compute it by hand.
4. Ask what happens at the extremes: when x is 0, very large or negative.

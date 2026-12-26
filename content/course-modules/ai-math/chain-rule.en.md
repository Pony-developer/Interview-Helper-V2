A neural network is a chain of simple functions: multiply, add, bend, repeat. The **chain rule** finds the derivative of the whole from the derivatives of the links.

## The rule

If y depends on u, and u depends on x, the effects are **multiplied**:

```text
dy/dx = dy/du · du/dx
```

Turn the first gear, and the second turns 3 times faster; the third is 2 times faster than the second. So the third is 6 times faster than the first.

```python
def g(x):
    return 3 * x + 1          # g' = 3

def f(u):
    return u ** 2             # f' = 2u

x = 2.0
u = g(x)
print("chain rule:", 2 * u * 3)
h = 1e-5
print("check:", round((f(g(x + h)) - f(g(x - h))) / (2 * h), 4))
```

```text
chain rule: 42.0
check: 42.0
```

If x influences y in **several ways**, the results of all the paths are added.

## Forwards and backwards

One neuron with the squared error, written as small steps:

```text
z = w·x + b          a = σ(z)          L = (a − y)²
```

First the **forward pass** computes the values and remembers them. Then the **backward pass** goes from the loss to the weights and multiplies by the derivative of each step:

```python
import math

x, y = 1.5, 1.0               # input and the right answer
w, b = 0.8, -0.4              # weights

z = w * x + b                 # forward
a = 1 / (1 + math.exp(-z))
L = (a - y) ** 2

dL_da = 2 * (a - y)           # backward
dL_dz = dL_da * a * (1 - a)
dL_dw = dL_dz * x
dL_db = dL_dz * 1
print("loss", round(L, 4), "| dL/dw", round(dL_dw, 4), "| dL/db", round(dL_db, 4))
```

```text
loss 0.0961 | dL/dw -0.199 | dL/db -0.1326
```

`dL_dz` is used twice, for w and for b, but computed once. This is **backpropagation**: the chain rule, applied from the end, with intermediate results reused. All the gradients, even a billion of them, cost only a few times more than the forward pass.

## With matrices

For a layer `Z = XW` the rule looks the same, and the shapes tell what to transpose:

```text
∂L/∂W = Xᵀ · ∂L/∂Z          (d, k) = (d, n) · (n, k)
∂L/∂X = ∂L/∂Z · Wᵀ          (n, d) = (n, k) · (k, d)
```

The second line passes the gradient on to the previous layer.

## Libraries do it for you

PyTorch and JAX record the operations and go back through them by themselves. It's called **automatic differentiation**, or autograd:

```python
import torch

w = torch.tensor(0.8, requires_grad=True)
b = torch.tensor(-0.4, requires_grad=True)
loss = (torch.sigmoid(w * 1.5 + b) - 1.0) ** 2
loss.backward()
print(w.grad, b.grad)
```

(PyTorch doesn't run in the browser, so try it on your computer: the numbers are the same as above. In the next practice you'll write such a library yourself.)

## Why depth is difficult

In a deep network the chain is long, and a product of many factors is treacherous:

```python
for name, factor in [("sigmoid at best", 0.25), ("a bit less than one", 0.9), ("a bit more than one", 1.1)]:
    print(f"{name}: 50 layers give {factor ** 50:.1e}")
```

```text
sigmoid at best: 50 layers give 7.9e-31
a bit less than one: 50 layers give 5.2e-03
a bit more than one: 50 layers give 1.2e+02
```

Gradients **vanish**, and the first layers don't learn, or **explode**, and the weights turn into `nan`. Hence the usual parts of modern networks: ReLU-like functions, normalization of layers, careful initial weights, gradient clipping, and residual connections `y = x + f(x)`, whose derivative always contains a one.

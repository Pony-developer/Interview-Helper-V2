Write the heart of PyTorch in about forty lines. A `Value` keeps a number and its `parents`: the values it was made from, each with a **local derivative**. For a sum both are 1; that part is ready.

- `__mul__`: for `a·b` the derivative by a is b, and by b it's a;
- `__pow__(n)`: for `xⁿ` it's `n·xⁿ⁻¹`, where `n` is an ordinary number;
- `tanh`: `1 − tanh(x)²`. Like the sigmoid, tanh bends a number, but into the range from −1 to 1;
- `backward()`: set `self.grad = 1.0`, then go from the result to the beginning and give each parent `value.grad * local`.

Two traps:

1. A value may be used **several times**, so its gradient is a sum: write `+=`, not `=`.
2. A value may pass its gradient on only when it has received everything itself. So order the values first: each one after all that were made **from** it. A recursive function that visits the parents and then adds the value to a list gives the reverse of this order.

In the end the checks train a neuron with your class.

## Expected output

```text
4.0 -3.0 2.0 1.0
12.0 7.0
-0.9279 True
2.7836 True
-1.8557 True
step 0 loss 0.90038
step 10 loss 1e-05
step 20 loss 0.0
step 30 loss 0.0
```

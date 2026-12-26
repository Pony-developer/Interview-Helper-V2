Before letting a computer look for weights, find them yourself. A network here is a tuple `(W1, b1, W2, b2)`, and its answer is `ReLU(x @ W1 + b1) @ W2 + b2`.

- `xor_net()`: two inputs, two hidden neurons, one output. For the inputs 00, 01, 10, 11 it must give 0, 1, 1, 0;
- `through_points(xs, ys)`: a network with one input and `len(xs) − 1` hidden neurons, whose graph goes through all the given points and is straight between them. A hint: neuron number `i` computes `ReLU(x − xs[i])`, that is, it switches on in point `i` and from there on changes the slope of the graph. By how much must it change?
- `collapse(layers)`: a list of layers `(W, b)` between which there are no activations. Return one pair `(W, b)` that gives the same answers.

The second function is the proof of the universal approximation theorem for one variable: the more neurons, the closer to a sine.

## Expected output

```text
XOR: [0.0, 1.0, 1.0, 0.0]
hidden neurons: 3
in the points: [2.0, 5.0, 1.0, 1.0]
between them: [3.5, 3.0, 1.0]
sine with 4 neurons: the largest error 0.232
sine with 19 neurons: the largest error 0.012
sine with 79 neurons: the largest error 0.001
three layers without activations are one: (4, 3) (3,) True
```

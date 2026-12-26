Write layers that can not only compute an answer, but also learn. This is how neural network libraries are built inside.

- `Linear`: in `forward` remember the input. `backward(g)` gets the gradient by the output, saves `self.dW` and `self.db`, and returns the gradient by the input;
- `ReLU`: lets the gradient through only where the input was positive;
- `CrossEntropy`: `forward(logits, y)` is the mean of `−ln(chance of the right class)`; `backward()` is the gradient by the logits, `(p − y) / n`;
- `Network.backward(g)`: goes over the layers in reverse order and returns the gradient by the input of the network;
- `train(…)`: in each epoch a new order from `rng.permutation(len(X))`, then batch after batch: forward, loss, backward, a step `−lr · gradient`. Return the mean loss of the batches for each epoch.

The checks compare your gradients with numeric ones: each weight is moved a little, and the change of the loss is measured.

## Expected output

```text
loss of equal logits is ln 3: 1.0986
dW1 (5, 4) as the numeric one: True
db1 (4,) as the numeric one: True
dW2 (4, 3) as the numeric one: True
dx (6, 5) as the numeric one: True
epochs: 15 | the loss falls: True
accuracy on new digits above 0.88: True
```

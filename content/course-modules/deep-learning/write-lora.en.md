Write LoRA: a frozen matrix and a small trainable correction to it.

- `LoRA(W, rank, alpha, rng)`: `A` is `rng.normal(0, 1 / √rank, (inputs, rank))`, `B` is zeros `(rank, outputs)`;
- `forward(x)`: `x @ W + x @ A @ B · alpha / rank`;
- `backward(g)`: by the gradient `g` of the output compute `self.dA` and `self.dB`. There's no need to compute the gradient for `W`: it's frozen. This is where the memory is saved. A hint about the shapes: `dA` is the same as `A`;
- `merged()`: one matrix instead of three, without changing `W`;
- `tune(layer, X, Y, steps, lr)`: gradient descent on all the data at once. The loss is the mean of the squares of the errors over all the numbers;
- `lora_size(n_in, n_out, rank)`: how many numbers are trained;
- `training_memory_gb(parameters, method, trained)`: a rough estimate of memory by the rules in the comment.

In the checks the new task differs from the old one by a matrix of rank 2, and a correction of rank 3 learns it completely.

## Expected output

```text
shapes: (12, 3) (3, 10) | at the start nothing changes: True
the correction works: True
gradients: True True
steps: 400 | the loss fell more than 1000 times: True
the main weights are untouched: True
merged gives the same: (12, 10) True
the rank of the correction: 2
numbers to train in one layer 4096 × 4096: 65536 = 0.39%
full   7 billion: 112.0 GB
lora   7 billion: 14.3 GB
qlora  7 billion: 3.8 GB
```

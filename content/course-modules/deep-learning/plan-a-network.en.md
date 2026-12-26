Before a long training it's useful to count the network on paper: which shapes come out, how many parameters there are and how far a neuron sees.

- `plan(layers, shape)`: for each layer a triple (layer, shape of the output, number of parameters);
  - `("conv", channels, kernel, stride, padding)`: the new side is `(n + 2 · padding − kernel) // stride + 1`, the parameters are the weights and one bias for each new channel;
  - `("pool", size)`: the sides are divided by `size` with rounding down;
  - `("flatten",)`: the picture turns into a row of numbers;
  - `("linear", outputs)`: weights and biases;
  - if a side turns out to be less than 1: `ValueError("layer 1: the picture is too small")`; a linear layer right after a picture: `ValueError("layer 1: flatten first")`. The layers are counted from 0;
- `receptive_field(layers)`: how many pixels in a row influence one number of the output. Begin with `field = step = 1`; for each layer `field += (kernel − 1) · step`, then `step *= stride`. A pool has its size as both the kernel and the stride.

The first network in the checks is LeNet, which read digits on cheques in the nineties. See in which layers most of its parameters are.

## Expected output

```text
conv    (6, 28, 28)       156
pool    (6, 14, 14)         0
conv    (16, 10, 10)     2416
pool    (16, 5, 5)          0
flatten (400,)              0
linear  (120,)          48120
linear  (84,)           10164
linear  (10,)             850
total: 61706
one linear layer 224 × 224 × 3 -> 1000: 150529000
receptive field of LeNet: 16
three layers 3 × 3 see as much as one 7 × 7: 7 7
and need fewer parameters: 110784 < 200768
strides see farther: 31
ValueError: layer 1: the picture is too small
ValueError: layer 1: flatten first
```

Write the skeleton of PyTorch: the class from which all networks are inherited, and an optimizer. `Parameter` is ready: it has `data` and `grad`.

`Module`:

- `named_parameters(prefix)`: a generator of pairs (name, parameter). Go over the attributes of the object (`vars(self)`) in the order in which they were created. If the attribute is a `Parameter`, yield it; if it's another `Module`, go inside, and the names get a prefix with a dot: `block.first.weight`;
- `parameters()`: a list of only the parameters;
- `train(mode=True)` sets `training` here and in all the modules inside, `eval()` is `train(False)`. Both return `self`;
- `state_dict()`: names and **copies** of the numbers;
- `load_state_dict(state)`: copies the numbers into the parameters. If the names don't match, `KeyError` with the text `missing [...], unexpected [...]` (sorted lists of names).

`SGD`:

- `step()`: `v = momentum · v + grad`, `data −= lr · v`. Each parameter has its own `v`, at first zeros. Skip the parameters whose `grad` is `None`;
- `zero_grad()`: every `grad` becomes `None`.

## Expected output

```text
block.first.weight (3, 4)
block.first.bias (4,)
head.weight (4, 2)
head.bias (2,)
scale (1,)
numbers in total: 27
eval returns the model: True | reaches the inner parts: True True
train turns it back: True
after the first step: [-0.1]
after the second: [-0.29]
gradients are cleared: True
without a gradient nothing moves, with one it does: [-0.561]
a loaded copy answers the same: True
the copy is independent: True
KeyError: missing ['head.bias'], unexpected ['extra']
```

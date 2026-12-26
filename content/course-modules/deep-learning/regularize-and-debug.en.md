A network with a million weights can learn a small training set by heart. And even a healthy one refuses to learn because of one line. This lecture is about both.

## Against overfitting

In order of benefit:

1. **More data**, or a pretrained network, which has already seen a lot of it.
2. **Augmentation**: new examples out of old ones without changing the meaning. Turn and crop a photo, change its brightness; paraphrase a text. But don't mirror a photo of a road sign with an arrow.
3. **Early stopping**: keep the weights of the best epoch by validation.
4. **Weight decay** in AdamW.
5. **Dropout**.

**Dropout** turns off random neurons at each training step. The network can't rely on a single one, so the knowledge is spread over many:

```python
import numpy as np

rng = np.random.default_rng(0)
h, p = np.ones((2, 10)), 0.3
keep = rng.random(h.shape) >= p
print((h * keep / (1 - p)).round(2))
print("the mean over many tries:", np.mean([(h * (rng.random(h.shape) >= p) / (1 - p)).mean() for _ in range(5000)]).round(2))
```

```text
[[1.43 0.   0.   0.   1.43 1.43 1.43 1.43 1.43 1.43]
 [1.43 0.   1.43 0.   1.43 0.   1.43 1.43 0.   1.43]]
the mean over many tries: 1.0
```

The rest are divided by `1 − p`, so that the sum stays the same on average. At work dropout is turned off by `model.eval()`. Usual values are 0.1–0.5. Large language models are trained nearly without it: they have so much data that they hardly manage to see it twice.

## Normalization

Each layer learns on the outputs of the previous one, and those change all the time. Normalization returns them to a mean of 0 and a spread of 1, and then lets the network choose a convenient scale by two learned numbers, a gain and a shift:

```python
import numpy as np

h = np.array([[1.0, 2.0, 3.0], [100.0, 200.0, 300.0]])     # two examples, three neurons
norm = lambda a, axis: ((a - a.mean(axis=axis, keepdims=True)) / a.std(axis=axis, keepdims=True)).round(2)
print("batch norm, by columns:", norm(h, 0).tolist())
print("layer norm, by rows:   ", norm(h, 1).tolist())
```

```text
batch norm, by columns: [[-1.0, -1.0, -1.0], [1.0, 1.0, 1.0]]
layer norm, by rows:    [[-1.22, 0.0, 1.22], [-1.22, 0.0, 1.22]]
```

- **Batch norm**: each neuron over the batch. Good for images with large batches. It depends on the neighbours in the batch, and at work it uses remembered means, so it behaves differently in training and at work.
- **Layer norm**: each example over its own neurons. It doesn't depend on the batch or on the length of a text, so it's the one in transformers. A simplified version without subtracting the mean is **RMSNorm**, used in Llama.

With normalization networks learn faster, stand a larger learning rate and depend less on the initial weights.

## How to look for a mistake

Neural networks break silently. So check them in order, from cheap to expensive:

1. **Data.** Print an example right before the model: text, label, shape, minimum and maximum. Half of the mistakes are here.
2. **The loss at the start** should be about `ln K`.
3. **One batch** should be overfitted to almost zero.
4. **A simple model** on the same data. If the network is worse than logistic regression, something is wrong.
5. Only then complicate, **one change at a time**.

## What the curves say

| What you see | What it means | What to do |
| --- | --- | --- |
| the loss stands still | the rate is too small, or the gradient doesn't get through | overfit one batch, change the rate by 10 times |
| the loss is `nan` | the numbers blew up | a smaller rate, clipping, check the data |
| it jumps up and down | the rate is too large or the batch too small | lower the rate, add a schedule |
| training falls, validation rises | overfitting | the list above |
| both stopped high | underfitting | a larger network, longer training |
| validation is better than training | dropout works only in training, or there's a leak | check the split |

Keep a journal of experiments: the settings, the curve, the conclusion. TensorBoard, Weights & Biases or MLflow draw it for you. In a week you won't remember how number 14 differed from number 15.

## Compare honestly

Two runs with different seeds give slightly different results. If a new idea adds 0.3% and the spread between seeds is 0.5%, it's not an idea but luck. Run three to five times, at least for the important conclusions.

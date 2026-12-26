Why not make do with one layer? There are two answers: what a line can't do, and what depth gives for free.

## A task a line can't solve

XOR: the answer is "yes" when exactly one of the two inputs is on. Draw the four points on paper, and you'll see that no straight line separates them. Two hidden neurons are enough:

```python
import numpy as np
from sklearn.linear_model import LogisticRegression

X, y = np.array([[0, 0], [0, 1], [1, 0], [1, 1]]), np.array([0, 1, 1, 0])
print("a line is right in", LogisticRegression().fit(X, y).score(X, y))

h = np.maximum(0, X @ np.ones((2, 2)) + [0, -1])      # how many are on; are both on
print("hidden layer:", h.tolist())
print("answer:", (h @ [1, -2]).tolist())
```

```text
a line is right in 0.5
hidden layer: [[0.0, 0.0], [1.0, 0.0], [1.0, 0.0], [2.0, 1.0]]
answer: [0.0, 1.0, 1.0, 0.0]
```

The hidden layer has **moved the points**: the two "yes" have come together, and now a line can separate them. That's what a network does: layer by layer it bends the space until the task becomes simple.

## Without activations depth is an illusion

```python
import numpy as np

rng = np.random.default_rng(0)
A, B, C = rng.normal(size=(4, 100)), rng.normal(size=(100, 100)), rng.normal(size=(100, 2))
x = rng.normal(size=(3, 4))
print("three layers equal one matrix 4 × 2:", np.allclose(x @ A @ B @ C, x @ (A @ B @ C)))
```

```text
three layers equal one matrix 4 × 2: True
```

10 000 weights in the middle have added nothing. A bend between the layers (even such a simple one as ReLU) makes them different.

## One wide layer can do everything, in theory

Each ReLU neuron adds one bend to the graph. With enough bends any smooth curve can be repeated: this is the **universal approximation theorem**. You'll build such a network by hand in the practice.

But the theorem only promises that the weights exist. It doesn't say how many neurons are needed or whether training will find them. In practice depth is cheaper:

- a layer reuses what the previous ones have found. From edges come corners, from corners eyes, from eyes a face;
- each layer can fold the space once more, so the number of pieces grows much faster with depth than with width.

```python
from sklearn.datasets import make_circles
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier

X, y = make_circles(600, noise=0.08, factor=0.5, random_state=0)
print("linear model:", LogisticRegression().fit(X[:400], y[:400]).score(X[400:], y[400:]))
for hidden in [(2,), (4,), (16,), (8, 8)]:
    network = MLPClassifier(hidden, solver="lbfgs", alpha=0.01, max_iter=2000, random_state=0).fit(X[:400], y[:400])
    print("hidden layers", hidden, "->", network.score(X[400:], y[400:]))
```

```text
linear model: 0.44
hidden layers (2,) -> 0.595
hidden layers (4,) -> 1.0
hidden layers (16,) -> 0.995
hidden layers (8, 8) -> 0.99
```

## Learned features

In classic machine learning a person thinks up the features, and the model weighs them. A deep network learns both parts at once: the last layer is an ordinary linear model, and everything before it makes features for that model. Two things follow:

- the output of the layer before the last is a useful description of the object, an **embedding**. It can be taken for search or for another task;
- a network trained on millions of images can be taken ready, and only the last layer replaced. That's **transfer learning**, without which there would be hardly any deep learning in ordinary companies.

## What it costs

- **Data.** Features from raw pixels need tens of thousands of examples, or a pretrained network.
- **Computing.** The training goes on graphics cards.
- **Explaining.** Weights of thousands of neurons can't be read like the weights of a linear model.

So on small tables, begin with what you know: linear models and boosting. Networks are for texts, images, sound and everything where nobody can write down the features.

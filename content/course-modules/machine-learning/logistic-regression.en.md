"Will the customer leave: yes or no?" A linear regression could give 1.4 or −0.2 here. **Logistic regression** adds one step: it passes the sum through a **sigmoid**, which turns any number into a probability from 0 to 1.

```text
z = w₁x₁ + w₂x₂ + … + b          p = 1 / (1 + e⁻ᶻ)
```

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(0)
n = 2000
df = pd.DataFrame({"days_silent": rng.uniform(0, 60, n), "tickets": rng.integers(0, 5, n)})
z = -4 + 0.08 * df["days_silent"] + 0.7 * df["tickets"]
left = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)

model = LogisticRegression().fit(df, left)
print("weights:", dict(zip(df.columns, model.coef_[0].round(2).tolist())), "base:", model.intercept_.round(1))

two = pd.DataFrame({"days_silent": [5, 50], "tickets": [0, 3]})
print("probabilities [stays, leaves]:", model.predict_proba(two).round(2).tolist())
print("answers:", model.predict(two))
```

```text
weights: {'days_silent': 0.08, 'tickets': 0.67} base: [-3.8]
probabilities [stays, leaves]: [[0.97, 0.03], [0.12, 0.88]]
answers: [0 1]
```

`predict_proba` gives a probability for each class, and `predict` compares it with 0.5. Take the probabilities whenever you can: 0.51 and 0.99 are both "leaves", but you'd act differently.

Despite its name, logistic regression is a model for classification.

## What the weights say

The sum `z` is the logarithm of the **odds**, `p / (1 − p)`. So a weight tells how many times the odds change when the feature grows by one:

```python
import numpy as np

for name, weight in (("one more ticket", 0.7), ("one more silent day", 0.08), ("ten more silent days", 0.8)):
    print(f"{name}: the odds are multiplied by {np.exp(weight):.2f}")
for p in (0.02, 0.5, 0.95):
    odds = p / (1 - p) * 2
    print(f"twice the odds: {p} -> {odds / (1 + odds):.2f}")
```

```text
one more ticket: the odds are multiplied by 2.01
one more silent day: the odds are multiplied by 1.08
ten more silent days: the odds are multiplied by 2.23
twice the odds: 0.02 -> 0.04
twice the odds: 0.5 -> 0.67
twice the odds: 0.95 -> 0.97
```

The odds always grow twofold, while the probability grows differently: strongly in the middle and barely at the edges. It's sensible: someone who's leaving with a probability of 95% can hardly be pushed further.

## Training

The model minimizes the **cross-entropy** (log loss), which you know from the course on mathematics: a confident wrong answer costs the most. There's no direct formula, so the weights are found step by step, by a version of gradient descent.

scikit-learn turns regularization on **by default**. Its parameter `C` works the other way round: a small `C` is a strong penalty. So scale the features first, and if you see the warning `ConvergenceWarning`, it's most often the scale that's to blame.

## Several classes

For three or more classes the model has its own weights for each, and instead of the sigmoid there's **softmax**: the probabilities add up to 1.

```python
from sklearn.datasets import load_wine
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0, stratify=y)
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_train, y_train)
print("accuracy:", round(model.score(X_test, y_test), 3), "| weights:", model[-1].coef_.shape)
print(model.predict_proba(X_test[:2]).round(3).tolist())
```

```text
accuracy: 1.0 | weights: (3, 13)
[[0.001, 0.001, 0.997], [0.867, 0.132, 0.001]]
```

If an example can have several labels at once ("payment" and "complaint"), that's another task: a separate yes-or-no model for each label.

## Where it's used

Logistic regression divides the space with a straight line (a plane), so without extra features it doesn't see complex shapes. But it's fast, gives decent probabilities, and its decisions can be explained. On top of good features it's hard to beat: for example, on **embeddings** of texts from a language model. "Embeddings + logistic regression" is a common and cheap way to sort letters by topic.

The last layer of a neural network that chooses a class is the same logistic regression too, only its features were made by the previous layers.

A model finds relations between the columns it's given. If what matters isn't in the columns, no model will help. Creating features means telling the model what you know about the task.

## One good feature

In an office people complain when it's too cold **or** too hot. A linear model can only say "the hotter, the more complaints" or the opposite:

```python
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(0)
temperature, people = rng.uniform(14, 28, 1000), rng.integers(1, 30, 1000)
complaint = (np.abs(temperature - 21) + rng.normal(0, 0.5, 1000) > 4).astype(int)
model = make_pipeline(StandardScaler(), LogisticRegression())
print("temperature as is:       ", cross_val_score(model, np.c_[people, temperature], complaint).mean().round(2))
print("plus distance from 21 °C:", cross_val_score(model, np.c_[people, temperature, np.abs(temperature - 21)], complaint).mean().round(2))
```

```text
temperature as is:        0.58
plus distance from 21 °C: 0.94
```

One column, made by a person who knows what 21 °C means, did what no amount of data would have done for this model.

What usually works:

- **ratios and differences**: price per metre, the share of returned orders, "today against the usual";
- **counts over a period**: visits in 7 and 30 days, and their ratio;
- **time since an event**: days since the last order;
- **flags**: a holiday, the first order, a gap in the data.

## Time

From a date take what matters: the hour, the day of the week, the month, a holiday. The hour is a circle, 23 and 0 are neighbours. For linear models it's described by two numbers:

```python
import numpy as np

hour = np.array([0, 6, 12, 23])
circle = np.c_[np.sin(2 * np.pi * hour / 24), np.cos(2 * np.pi * hour / 24)]
print(circle.round(2).tolist())
print("from 23 to 0:", np.linalg.norm(circle[3] - circle[0]).round(2), "| from 12 to 0:", np.linalg.norm(circle[2] - circle[0]).round(2))
```

```text
[[0.0, 1.0], [1.0, 0.0], [0.0, -1.0], [-0.26, 0.97]]
from 23 to 0: 0.26 | from 12 to 0: 2.0
```

## Many categories

One-hot of 5000 cities gives 5000 columns. Other ways:

- join rare ones into "other": `OneHotEncoder(min_frequency=20)`;
- replace a category with its **frequency**;
- **target encoding**: replace it with the mean of the target. It's strong, but dangerous: for a city that occurs once the "mean" is the answer itself. Take `TargetEncoder` from scikit-learn: it computes the means on other folds and pulls rare ones towards the overall mean.

## Text

The simplest is **TF-IDF**: a column for each word, and in it how often the word is in this text, multiplied by how rare it is in the others.

```python
from sklearn.feature_extraction.text import TfidfVectorizer

texts = ["the card was charged twice", "the card was declined", "the courier lost the parcel"]
vectorizer = TfidfVectorizer()
table = vectorizer.fit_transform(texts)
weights = dict(zip(vectorizer.get_feature_names_out(), table.toarray()[1].round(2).tolist()))
print(table.shape, {word: w for word, w in weights.items() if w})
```

```text
(3, 9) {'card': 0.48, 'declined': 0.63, 'the': 0.37, 'was': 0.48}
```

"Declined" weighs more than "the": it's the word that makes this text different. Together with logistic regression it's a strong baseline for sorting letters. Its limit is that "parcel" and "package" have nothing in common for it.

**Embeddings** from a language model solve this: a text becomes a vector of several hundred numbers, and texts close in meaning have close vectors. They're ordinary numeric features: compute them once, save them and train a logistic regression on them.

## Which to keep

Extra features slow things down, make the model fragile and add noise. Remove a feature if the quality on cross-validation doesn't get worse without it. Before adding one, ask about its price at work: is it available at the moment of the prediction, how long does it take to get, who's responsible for it?

Gradient boosting finds many combinations by itself, and neural networks create features from pixels and words. But even they aren't able to know that yesterday was a holiday, until you tell them.

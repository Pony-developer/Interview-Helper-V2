Even if the work is only about language models, classic machine learning is asked about: it shows whether you understand what a model is, how it's checked, and why it lets you down. Say your answer aloud first, then read on.

## The foundations

**What's overfitting, and how is it noticed?** The model has memorized the examples together with the noise: it's excellent on the training data and noticeably worse on new data. It's noticed by the difference between the two. What helps: more data, a simpler model, regularization, early stopping.

**And underfitting?** It's bad on both. Adding data won't help here; a stronger model or better features are needed.

**What are bias and variance?** Bias is an error because of too simple a model. Variance is how much the model changes if it's trained on other data. A deep tree has a small bias and a large variance; averaging many of them (a random forest) lowers the variance.

```python
import numpy as np

rng = np.random.default_rng(4)
def sample(n):
    x = rng.uniform(-1, 1, n)
    return x, np.sin(3 * x) + rng.normal(0, 0.3, n)

train, new = sample(20), sample(1000)
for degree in (1, 3, 9):
    curve = np.polynomial.Polynomial.fit(*train, degree)
    errors = [np.mean((curve(x) - y) ** 2) for x, y in (train, new)]
    print(f"degree {degree}: train {errors[0]:.3f}, new {errors[1]:.3f}")
```

```text
degree 1: train 0.240, new 0.299
degree 3: train 0.077, new 0.105
degree 9: train 0.056, new 0.966
```

Where is underfitting here, and where is overfitting? The noise alone gives 0.09, and it's impossible to be better than that on new data.

## Checking

**Why are three parts of the data needed?** We train on the first, choose the settings on the second, and look at the third once, at the end. If you choose by the test, it turns into a second validation set, and the estimate becomes too optimistic.

**What's a leak?** The model saw during training what it won't have in real work: the future, the answer in a feature, a copy of a test row. The signs: a result that's suspiciously good, one feature that decides everything. For data with time split by time, and for data on people split by people.

**When does accuracy deceive?** When the classes are unequal. With 1% of fraud, the model "there's no fraud" has 99%. Then look at precision (how many of the flagged are right), recall (how many of the real ones are found), and choose the threshold by the price of errors.

**ROC AUC or PR AUC?** ROC AUC is the probability that a random positive example is ranked above a random negative one. If positive ones are very rare, it may look good with a useless precision, so PR AUC says more.

## Models

**When do you take boosting, and when a neural network?** Tables with hundreds of thousands of rows: gradient boosting is usually as good or better, faster and simpler. Text, images, sound: networks, most often already trained ones.

**What's the difference between bagging and boosting?** Bagging trains trees independently and averages them. Boosting trains them one after another, and each corrects the mistakes of the previous ones; so it can be overtrained with too many trees.

**What do L1 and L2 do?** Both penalize large weights. L1 makes some of them exactly zero, that is, selects features. L2 reduces all of them evenly.

**Why are features scaled?** Methods with distances and gradients (kNN, k-means, linear models, networks) otherwise listen to the feature with the largest numbers. Trees don't need this.

## The favourite question

**"The model works well in tests and badly in production. Why?"** Go through it in order, aloud:

1. A leak or duplicates in the test, so it was never good.
2. The features are computed differently in training and in the service.
3. The data has changed: a new season, a new country, a new form.
4. The metric doesn't correspond to what the users need.
5. The model itself influences the data: we only see the results of what it recommended.

And finish with an action: "First I'd compare the distribution of the features and take 50 fresh mistakes to look at with my own eyes."

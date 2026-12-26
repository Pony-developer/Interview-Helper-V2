"The accuracy is 95%" sounds good until you ask: 95% of what? Different mistakes have a different price, so they're counted separately.

## The confusion matrix

```python
import numpy as np
from sklearn.metrics import classification_report, confusion_matrix

y = np.array([1] * 20 + [0] * 380)                          # 20 frauds among 400 payments
p = np.array([1] * 12 + [0] * 8 + [1] * 18 + [0] * 362)     # what the model said
print(confusion_matrix(y, p))
print(classification_report(y, p, target_names=["normal", "fraud"], digits=2))
```

```text
[[362  18]
 [  8  12]]
              precision    recall  f1-score   support

      normal       0.98      0.95      0.97       380
       fraud       0.40      0.60      0.48        20

    accuracy                           0.94       400
   macro avg       0.69      0.78      0.72       400
weighted avg       0.95      0.94      0.94       400
```

The rows are the truth, the columns are the answers:

| | said "normal" | said "fraud" |
| --- | --- | --- |
| **normal** | 362, right (TN) | 18, a false alarm (FP) |
| **fraud** | 8, missed (FN) | 12, found (TP) |

- **Precision** = TP / (TP + FP) = 12 / 30 = 0.4. When the model says "fraud", how often is it right?
- **Recall** = TP / (TP + FN) = 12 / 20 = 0.6. Which share of the frauds has it found?
- **F1** is their harmonic mean. It's high only when both are high.
- **Accuracy** = 374 / 400 = 0.94. And the answer "always normal" has 0.95!

With rare classes accuracy is useless. Which of the other two to watch depends on the price: a missed disease is worse than an extra test, so recall is needed; a good letter in spam is worse than a missed advertisement, so precision.

## The threshold

A model gives a probability, and it's you who draw the border. Lower it, and there will be more found and more false alarms:

```python
import numpy as np
from sklearn.metrics import precision_score, recall_score

rng = np.random.default_rng(0)
y = (rng.random(5000) < 0.05).astype(int)
chance = 1 / (1 + np.exp(-rng.normal(np.where(y == 1, 0.5, -3), 1.2)))
for t in (0.1, 0.3, 0.5, 0.7):
    print(f"threshold {t}: recall {recall_score(y, chance >= t):.2f}, precision {precision_score(y, chance >= t):.2f}, alarms {(chance >= t).sum()}")
```

```text
threshold 0.1: recall 0.98, precision 0.17, alarms 1502
threshold 0.3: recall 0.87, precision 0.55, alarms 410
threshold 0.5: recall 0.66, precision 0.87, alarms 198
threshold 0.7: recall 0.38, precision 0.99, alarms 99
```

It's a slider, not a setting of the model. 0.5 is only a habit. The threshold is chosen by the cost of mistakes, or by what the team can handle: "we can check 200 payments a day".

If the probabilities are honest, there's a formula: act when `p > alarm / (alarm + miss)`. If a missed fraud costs 100 and an extra check costs 5, it's worth checking from 5 / 105, that is, from about 0.05.

## Without a threshold

To compare models before choosing a threshold, one looks at all the thresholds at once:

- **ROC AUC**: how often a random positive example gets a higher score than a random negative one. 0.5 is guessing, 1 is perfect order. It doesn't depend on the share of classes, and that's why it looks too good on rare ones.
- **PR AUC** (`average_precision_score`): the area under the curve of precision and recall. For rare classes it's more honest: guessing gives not 0.5 but the share of the class.

```python
import numpy as np
from sklearn.metrics import average_precision_score, roc_auc_score

rng = np.random.default_rng(0)
for share in (0.5, 0.01):
    y = (rng.random(50_000) < share).astype(int)
    score = rng.normal(np.where(y == 1, 2, 0), 1)
    print(f"positives {share:.0%}: ROC AUC {roc_auc_score(y, score):.2f}, PR AUC {average_precision_score(y, score):.2f}")
```

```text
positives 50%: ROC AUC 0.92, PR AUC 0.92
positives 1%: ROC AUC 0.92, PR AUC 0.30
```

The model separates the classes equally well in both cases, and ROC AUC is the same. But when there's one positive in a hundred, most alarms are false, and only PR AUC shows it.

## Many classes

- **macro**: the mean over the classes. A rare class weighs as much as a frequent one.
- **weighted**: the mean weighted by the size of the classes.
- **micro**: over all the examples together; with one label per example it's equal to accuracy.

If a rare topic matters to you, look at macro, and at each class separately. In a confusion matrix you can see right away which two topics are mixed up.

## If the class is rare

1. First the right metric and threshold: that's often enough.
2. `class_weight="balanced"` makes mistakes on the rare class more expensive during training.
3. Copying rare examples or throwing out frequent ones is allowed **only in the training part**, after the split. The test must have the same shares as real life.

After steps 2 and 3 the probabilities are shifted: they can be compared, but not read as chances.

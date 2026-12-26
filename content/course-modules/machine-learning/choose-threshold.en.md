A model gives the chance of fraud. Decide from which chance on a payment should be checked, if a missed fraud costs 100 and an extra check costs 5.

Everywhere a payment is considered suspicious if `p >= threshold`. The thresholds to try are 0.01, 0.02, …, 0.99.

- `cost(y, p, threshold, miss, alarm)`: the total cost of mistakes, an `int`: `miss` for each missed fraud, `alarm` for each false alarm;
- `best_threshold(y, p, miss, alarm)`: the cheapest threshold; the smallest one if there are several;
- `recall_precision(y, p, threshold)`: a pair `(recall, precision)`, rounded to 2 digits;
- `threshold_for_recall(y, p, need)`: the largest threshold at which the recall is still at least `need`. Compare the exact recall, not a rounded one.

The threshold is chosen on the validation data and applied to the test. The found one is near the theoretical `alarm / (alarm + miss)`, because the chances in this data are nearly honest.

## Expected output

```text
105
threshold: 0.03 | cost on the test: 12450 instead of 33860
equal costs: 0.53
in theory: 0.048 0.5
recall of at least 0.6: threshold 0.28, on the validation (0.61, 0.51), on the test (0.59, 0.5)
recall of at least 0.9: threshold 0.05, on the validation (0.91, 0.23), on the test (0.93, 0.24)
```

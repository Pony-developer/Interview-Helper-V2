At an interview for an AI engineer you'll be asked less about formulas and more about how you think: where the data comes from, how you'd check it and what may go wrong. Below are frequent questions with short answers. Try to answer aloud first.

## Basics

**What's overfitting, and how do you notice it?**
The model has learned the noise of the training data. A sign is a gap: excellent in training, noticeably worse on validation. What helps: more data, a simpler model, regularization, early stopping, fewer features.

**Bias and variance?**
Bias is an error because the model is too simple. Variance is an error because it depends too much on the particular sample. A shallow tree has the first, a deep one the second. A forest lowers variance by averaging, boosting lowers bias step by step.

**How do L1 and L2 differ?**
Both add a penalty for large weights. L2 pulls all of them towards zero, L1 makes some exactly zero and so chooses features.

**Why is logistic regression a "regression" if it classifies?**
It predicts a number, the logarithm of the odds, by a linear formula. The sigmoid turns it into a probability, and the class appears only after you've chosen a threshold.

## Metrics

**Precision or recall?**
It depends on which mistake is more expensive. An illness: recall, so as not to miss it. Automatic blocking: precision, so as not to offend honest people. Better still, name the price of both and choose the threshold by it.

**When does ROC-AUC mislead?**
When the positive class is very rare: a thousand false alarms among a million is a tiny share, and the curve looks excellent. Look at PR-AUC and at precision in the part of the list that people will really check.

**The accuracy is 95%. Is that good?**
Compared with what? What does the most frequent class give, and the current rule, and a person?

## Data

**The test has 0.97, and at work it's 0.75. What do you do?**
I compare the features of the same rows in training and in the service. I look for a leak: a feature from the future, the same people in both parts, preparation before the split. Then I check whether the users at work are the same as in the data.

**The classes are 1 to 100. What do you do?**
First a suitable metric and threshold. Then, if needed, class weights. Resampling only in the training part, and remember that it spoils the probabilities.

**There are gaps. What do you do?**
I find out why. If the gap itself says something, I add a flag. Then the median or a separate category, inside the pipeline, or a model that accepts gaps.

## Models

**How does boosting differ from a random forest?**
A forest trains deep trees independently and averages them. Boosting trains shallow ones in turn, each correcting the previous ones. Boosting is usually more accurate and needs early stopping; a forest is easier to use.

**Why not take a neural network at once?**
On tables boosting is usually no worse, trains faster and is easier to explain. For texts and images I'd take a pretrained network.

**When would you take a classic model and not an LLM?**
Tabular data, many identical decisions, strict limits on time and cost, a need for repeatable answers. And I'd check both on the same set.

## "Design a system"

"Build a model that predicts who will leave." Go in this order, aloud:

1. **Why**: what will we do with the answer? A call? How many calls a day can we make?
2. **Target**: "left" means what exactly, over which period, at what moment do we predict?
3. **Baseline**: a rule such as "silent for 30 days".
4. **Data and leaks**: only what was known at that moment.
5. **Check**: a split by time, precision among the first N, money.
6. **Model**: logistic regression, then boosting.
7. **Launch**: a nightly batch, a log, a fallback.
8. **Afterwards**: an A/B test of calls, monitoring, retraining.

Many candidates begin with step 6. If you begin with the first one, you'll already be remembered.

## About yourself

Prepare one project for three minutes: the task, the baseline, what you did, the number at the end, **what went wrong** and what you'd do differently. A story about a leak that you found yourself is worth more than any accuracy.

And if you don't know, say so, and tell how you'd find out. That's what the work consists of.

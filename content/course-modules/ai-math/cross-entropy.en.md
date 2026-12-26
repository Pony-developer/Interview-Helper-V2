Nearly every classifier and every language model is trained with one loss function, **cross-entropy**. After entropy it takes only one more step.

## The definition

Events happen with probabilities p, and the model predicts q. The average surprise of someone who believes q is

```text
H(p, q) = −Σᵢ pᵢ log qᵢ
```

It's the smallest when q = p, and then it equals the entropy H(p). The worse the model, the more often it's surprised.

## One right answer

In training p is usually simple: the right class has 1, and the rest have 0 (a **one-hot** vector). Only one term of the sum remains:

```text
loss = −log q(right class)
```

```python
import math

for q in (0.99, 0.9, 0.5, 0.1, 0.001):
    print(f"p(right) = {q}: loss {-math.log(q):.2f}")
```

```text
p(right) = 0.99: loss 0.01
p(right) = 0.9: loss 0.11
p(right) = 0.5: loss 0.69
p(right) = 0.1: loss 2.30
p(right) = 0.001: loss 6.91
```

The loss is close to zero for a confident right answer and very large for a confident wrong one. So the model learns to give honest probabilities, not only to guess. Accuracy can't do that: it doesn't distinguish 0.51 from 0.99, and its derivative is zero almost everywhere.

For two classes it's called binary cross-entropy, or **log loss**: `−( y·log q + (1 − y)·log(1 − q) )`.

## Why this very loss

Take the principle of **maximum likelihood**: choose the weights with which the data you have seen is the most probable. The probability of all the examples is the product of `q(right)`. The logarithm turns it into a sum, the minus turns the maximum into a minimum, and dividing by n gives the mean. The result is cross-entropy.

The mean squared error follows from the same principle, if you assume normal noise. So loss functions aren't picked at random: each is a statement about how the data was made.

## Perplexity

The exponent of the mean loss is **perplexity**, "among how many equally likely options does the model hesitate":

```python
import numpy as np

p_right = np.array([0.2, 0.5, 0.9, 0.05, 0.6])       # what the model gave to each next token
loss = -np.log(p_right).mean()
print("loss:", loss.round(3), "perplexity:", np.exp(loss).round(2))
print("untrained, 50,000 tokens:", np.log(50_000).round(2), "->", round(np.exp(np.log(50_000))))
```

```text
loss: 1.183 perplexity: 3.26
untrained, 50,000 tokens: 10.82 -> 50000
```

Two practical uses:

- at the start of training the loss must be about `log(number of classes)`. If it's far from that, look for a bug;
- perplexities can be compared only with the same tokenizer and the same text.

## KL divergence

What does the model lose by believing q instead of p? Subtract the unavoidable part, the entropy:

```text
KL(p ‖ q) = H(p, q) − H(p) = Σᵢ pᵢ log(pᵢ / qᵢ)
```

```python
import numpy as np

def kl(p, q):
    return float((p * np.log(p / q)).sum())

teacher = np.array([0.7, 0.2, 0.1])
student = np.array([0.4, 0.4, 0.2])
print(round(kl(teacher, student), 4), round(kl(student, teacher), 4), kl(teacher, teacher))
```

```text
0.1838 0.192 0.0
```

It's never negative, it's zero only for equal distributions, and it isn't symmetric. You'll meet it where two distributions must be close: a small model learns from a large one (**distillation**), a model must not go too far from its original version during fine-tuning with rewards, and monitoring checks whether today's data is still like the training data.

## The gradient

One more reason to love this loss. For logits z with softmax q, the derivative is as simple as it can be:

```text
∂loss/∂zᵢ = qᵢ − pᵢ          "predicted minus right"
```

If the model predicts exactly right, the gradient is zero; the larger the mistake, the stronger the push. You'll check it in the practice.

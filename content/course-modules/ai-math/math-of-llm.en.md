Let's follow one token through a language model. You'll see that you already know every step.

| Step | Mathematics | Module |
| --- | --- | --- |
| token → vector | a row of the embedding matrix | Vectors |
| who listens to whom | `softmax(QKᵀ/√d)·V` | Matrices |
| processing each token | `W₂·f(W₁x)` | Matrices |
| addition `x + f(x)`, normalization | keeps the gradients alive | Gradients |
| vector → logits | dot products with vectors of all the tokens | Vectors |
| logits → probabilities | softmax with a temperature | Distributions |
| choosing a token | sampling | Distributions |

And training adds the rest:

| Step | Mathematics | Module |
| --- | --- | --- |
| how wrong the model is | cross-entropy, `−log q(right)` | Entropy |
| who is to blame | the chain rule from the end | Gradients |
| how to change the weights | AdamW on batches | Optimization |
| did it get better | a test set with an interval | Statistics |

## The whole path in one program

A toy model with one attention head, two-dimensional vectors, and weights that are written by hand and not trained:

```python
import numpy as np

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

words = ["I", "drink", "eat", "tea", "bread"]
E = np.array([[0.1, 0.1], [2.0, 0.0], [0.0, 2.0], [1.5, 0.2], [0.2, 1.5]])     # one row per word

text = ["I", "drink"]
X = E[[words.index(w) for w in text]]                     # (2, 2): tokens -> vectors
scores = X @ X.T / np.sqrt(2)                             # here Q = K = V = X
scores[np.triu_indices(2, k=1)] = -np.inf                 # no looking into the future
H = X + softmax(scores) @ X                               # attention and the addition of the input
logits = H[-1] @ E.T                                      # compare with every word
logits[[words.index(w) for w in text]] = -np.inf          # this toy never repeats a word
for word, p in zip(words, softmax(logits)):
    print(f"{word:6} {p:.3f}")
```

```text
I      0.000
drink  0.000
eat    0.003
tea    0.991
bread  0.006
```

"tea" wins because its vector points the same way as "drink". In a real model the vectors have thousands of numbers, there are dozens of layers with many heads, and the matrices for Q, K and V are learned. But there are no other operations: multiply, add, bend, normalize.

## Debugging by numbers

Mathematics is also a set of cheap checks:

1. **Shapes.** Write them in comments and in `assert`.
2. **The initial loss.** It should be about `log(number of classes)`.
3. **One batch.** A model must be able to learn a dozen examples almost to zero loss. If it can't, look for a bug, not for more data.
4. **Gradients.** Check your own formulas numerically; look at the norms: zeros and `nan` are visible at once.
5. **Sums.** Probabilities add up to 1, attention weights in each row too.
6. **A baseline.** Compare with the simplest rule, such as "always the most frequent class".

In the final project you'll use most of them.

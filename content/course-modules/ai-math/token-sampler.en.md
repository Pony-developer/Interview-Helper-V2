Write what happens after a language model has computed its logits.

- `probabilities(logits, temperature)`: `softmax(logits / temperature)`. Subtract the maximum before `exp`, so that huge logits don't overflow. With temperature 0 the whole probability goes to the largest logit;
- `keep_top_k(p, k)`: keep the `k` most probable tokens, set the others to 0, and divide by the sum;
- `keep_top_p(p, top_p)`: keep the smallest number of the most probable tokens whose sum is **at least** `top_p`. At least one always remains;
- `sample(p, u)`: `u` is a random number from 0 to 1. Return the number of the first token whose cumulative sum is greater than `u`.

The tokens must stay in their places: the filters only change the probabilities, also when `p` isn't sorted.

## Expected output

```text
temperature 0.5 [0.934 0.047 0.017 0.002 0.   ]
temperature 1.0 [0.71  0.158 0.096 0.035 0.001]
temperature 2.0 [0.478 0.226 0.176 0.107 0.014]
greedy [1. 0. 0. 0. 0.]
huge logits [0.731 0.269]
top 2 [0.818 0.182 0.    0.    0.   ]
top p 0.9 [0.736 0.164 0.1   0.    0.   ]
top p 0.1 [1. 0. 0. 0. 0.]
shuffled [0.    0.625 0.    0.375]
['Paris', 'Paris', 'London', 'Rome', 'banana']
frequencies are close: True
```

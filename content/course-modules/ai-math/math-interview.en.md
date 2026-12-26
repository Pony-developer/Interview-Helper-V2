At interviews for AI engineers nobody asks for proofs. They check whether you understand what your tools are doing. A good answer has three parts: the idea in one sentence, an example with numbers, and where it matters in practice.

## Linear algebra

**Cosine similarity or the dot product?** The cosine ignores length, the dot product doesn't. For normalized vectors they're equal, and the dot product is faster. Use what the authors of the embedding model recommend.

**What does a low rank mean?** The matrix has fewer independent directions than its size suggests, so it can be stored as a product of two narrow ones. LoRA is an example.

**Why does the order of the matrices matter?** The shapes, and the meaning too: turning and stretching isn't the same as stretching and turning. And by choosing the brackets, `A(Bx)`, one saves a lot of work.

## Calculus and optimization

**Explain backpropagation in a minute.** The forward pass computes and remembers the values, the backward pass applies the chain rule from the loss to the weights and reuses intermediate derivatives. So all the gradients cost about as much as a few forward passes.

**The loss is `nan`. What do you do?** Lower the learning rate, look at the norms of the gradients, turn on clipping. Then check the data for gaps and infinities, and the code for `log(0)` and division by zero.

**Why Adam?** Its steps adapt to the scale of each weight, so it works decently with default settings. The price is memory: two extra numbers per weight.

## Probability and statistics

**A test is 99% accurate and it's positive. Am I ill?** It depends on how common the illness is. Go through 10,000 imaginary people out loud: this shows the way you think.

**What's a p-value?** The probability of seeing a difference at least this large if in fact there's none. Not the probability that the hypothesis is true.

**The new prompt is better by 2%. Shall we release it?** On how many examples, with what interval? The same questions for both? How many prompts did you try? What does it cost?

**What does temperature do?** It divides the logits before softmax. Low makes the choice nearly certain, high evens out the chances. It doesn't make the answers truer.

## Information

**Why cross-entropy and not accuracy?** Accuracy changes in jumps and has no useful gradient. Cross-entropy is smooth, and it punishes confident mistakes.

**What's perplexity?** The exponent of the mean loss: among how many equally likely tokens the model hesitates.

## Quick estimates

Interviewers like calculations on a napkin. Practise these:

```python
print("7B weights, float16:", 7e9 * 2 / 1e9, "GB")
print("1M embeddings, 1536 x float32:", round(1e6 * 1536 * 4 / 1e9, 1), "GB")
print("95% interval, 85% on 400 questions: +-", round(1.96 * (0.85 * 0.15 / 400) ** 0.5 * 100, 1), "points")
print("10 steps at 97% each:", round(0.97 ** 10, 2))
print("loss of an untrained model, 100k tokens:", round(__import__("math").log(100_000), 1))
```

```text
7B weights, float16: 14.0 GB
1M embeddings, 1536 x float32: 6.1 GB
95% interval, 85% on 400 questions: +- 3.5 points
10 steps at 97% each: 0.74
loss of an untrained model, 100k tokens: 11.5
```

## If you don't know

Say what you do know, and reason aloud: "I don't remember the formula, but it must grow with the spread and fall with the number of examples". For this job that's a better answer than a memorized definition.

The next courses on the path use this mathematics every day: data analysis, machine learning, and work with language models. Come back to these lectures when a formula there looks unfamiliar.

At an interview you'll be asked not so much for definitions as for reasons: why this way and what will happen if it's done otherwise. Say the answers aloud, in your own words.

## Foundations

**Why are non-linear activations needed?** Without them any number of layers is one matrix, that is, a linear model.

**What is backpropagation?** The chain rule from the loss to the input. One forward and one backward pass give the derivatives by all the weights. The inputs of the layers have to be stored, hence the memory in training.

**Why can't the weights be initialized with zeros?** The neurons of a layer would get the same gradients and remain copies of each other.

**What are vanishing gradients, and what's done about them?** On the way back the gradient is multiplied by numbers less than one. The remedies: ReLU and GELU, a proper initialization, normalization, residual connections.

**Why cross-entropy and not accuracy?** Accuracy changes in jumps, so there's no gradient. And cross-entropy also punishes confident mistakes harder.

## Training

**The network doesn't learn. What will you do?** Look at the data right before the model; compare the first loss with `ln K`; overfit one batch; change the learning rate by orders of magnitude; look at the norms of the gradients. One change at a time.

**How does Adam differ from SGD?** It has a step for each weight, by the history of its gradients. It's less capricious about the learning rate. AdamW shrinks the weights separately from the gradient.

**Batch norm or layer norm?** The first normalizes a feature over the batch, and in training and at work behaves differently. The second normalizes one example over its features and doesn't depend on the batch, so it's in transformers.

**What does dropout do in training and at work?** In training it turns off random neurons and scales up the others; at work it's switched off.

**Not enough memory. What to do?** A smaller batch with accumulation of gradients, mixed precision, gradient checkpointing (compute again instead of storing), LoRA, a smaller model.

## Transformers

**Explain attention.** Each word makes a query, a key and a value. The dot products of the query with the keys turn into shares through softmax, and the answer is the sum of the values with these shares.

**Why divide by √d?** Otherwise with long vectors the scores are large, softmax gives everything to one word, and the gradient fades.

**Why several heads?** Different kinds of connections at the same time, for the same amount of work.

**How does a model know the order of words?** From the codes of positions; in modern models from RoPE, which rotates queries and keys so that only the distance matters.

**How do BERT and GPT differ?** An encoder without a causal mask, trained to fill in gaps, is for understanding. A decoder with a mask, trained to continue, is for generation.

**What's a KV cache?** The stored keys and values of past tokens. Without it each new token would require processing the whole text again. It takes memory that grows with the length and the number of users.

**Why is a long context expensive?** Attention grows as n², the cache as n. And the quality in the middle of a long text is lower.

## Adaptation

**A prompt, RAG or fine-tuning?** A prompt is first. RAG when facts are lacking, especially changeable ones. Fine-tuning when it's a skill, a format, or a price that's lacking.

**How does LoRA work?** The weights are frozen, and a correction in the form of a product of two narrow matrices is trained. There are hundreds of times fewer parameters, and an adapter can be swapped or merged.

**What does quantization do?** It stores weights in 8 or 4 bits with a scale for each group. There's 2–4 times less memory compared with 16 bits, and the loss of quality is usually small, but it must be measured on your own task.

## Quick calculations

It's good when you can estimate a size in your head:

```python
billions = 13
print("weights in 16 bits:", billions * 2, "GB; in 4 bits:", billions * 0.5, "GB")
print("full training with Adam: about", billions * 16, "GB")
print("a linear layer 1024 -> 4096:", f"{1024 * 4096 + 4096:,} parameters")
print("a convolution 64 -> 128, 3 × 3:", f"{64 * 128 * 9 + 128:,} parameters")
```

```text
weights in 16 bits: 26 GB; in 4 bits: 6.5 GB
full training with Adam: about 208 GB
a linear layer 1024 -> 4096: 4,198,400 parameters
a convolution 64 -> 128, 3 × 3: 73,856 parameters
```

## A task about a system

"Make a search by photo for a furniture shop." A good answer goes like this:

1. **Clarify**: how many goods, what photos do people send, what counts as success, what delay is allowed?
2. **A simple version**: a ready model for picture embeddings (CLIP or DINO), the nearest by cosine.
3. **Evaluation**: a hundred photos with right goods, the share of cases where the right one is among the first five.
4. **Improvement**: cut out the object from the photo, fine-tune on pairs "customer's photo — product", filters by category.
5. **Work**: an index of vectors, updating with new goods, monitoring, what to do when nothing similar is found.

A beginner starts with an architecture; an experienced engineer with a question about the purpose and with the simplest version.

## About your project

Be ready to tell about one project in five minutes: the task, the data, the simple baseline, what you tried, how you measured, what didn't work. The last part is asked about most of all. In the final project of this course you'll train an attention layer without libraries, and that's a good story: you'll be able to explain each line.

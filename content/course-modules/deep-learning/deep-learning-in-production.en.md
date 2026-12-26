The network is trained. Now it has to answer quickly, cheaply and every day. Usually this takes more time than the training.

## Speed: where to look

1. **Turn off what isn't needed**: `model.eval()` and `torch.inference_mode()`.
2. **Batches.** A graphics card processes 16 examples nearly as fast as one. A server collects the requests that came within several milliseconds and processes them together.
3. **Similar lengths together.** In a batch short texts are filled up to the longest one, and this is wasted work:

```python
import numpy as np

lengths = np.random.default_rng(0).lognormal(4, 0.8, 10_000).astype(int) + 1

def useful(lengths, batch=32):
    batches = [lengths[i:i + batch] for i in range(0, len(lengths), batch)]
    return lengths.sum() / sum(len(b) * b.max() for b in batches)

print(f"in the order of arrival: {useful(lengths):.0%} of the work is useful")
print(f"sorted by length: {useful(np.sort(lengths)):.0%}")
```

```text
in the order of arrival: 25% of the work is useful
sorted by length: 98%
```

4. **Fewer digits**: `bfloat16`, then int8.
5. **A compiled model**: `torch.compile`, or export to **ONNX** and ONNX Runtime, which works without PyTorch and is fast on a processor.
6. **A smaller model**: distillation. Often it's the most effective step, but also the longest.

Measure not the mean but the p95: how long the slowest 5% of requests take. And remember the first request, when the model is still loading.

## A processor or a graphics card

| Task | What's enough |
| --- | --- |
| a linear model, boosting | a processor |
| a small encoder, dozens of requests per second | a processor with ONNX and int8 |
| embeddings for millions of documents | a graphics card for several hours |
| generation with your own model | a graphics card all the time |

A graphics card is paid for by the hour, including at night. So first count: the price of a card per day divided by the number of requests, against the price of the same requests through an API.

## What to send out together with the model

- the weights and the **code** of the architecture;
- the preparation of the data: the tokenizer, the size of pictures, the normalization;
- the names of the classes in the right order;
- several examples with known answers, which are checked at start-up;
- the version of the data and the result on the test.

Half of the failures after a release are here: the network is the same, but the picture came in a different order of colours.

## What to watch

Everything that you learned about monitoring in the previous course holds true: the share of each class, confidence, drift, quality on fresh labels. In deep learning, add to this:

- **confidence doesn't mean rightness.** Networks are usually too self-assured, also on what they've never seen: show a cat to a classifier of digits, and it will say "8, 97%". Calibrate, and set a threshold for "I don't know";
- **strange inputs**: an empty text, a text 100 times longer than usual, a black photo;
- **attacks.** Tiny changes of pixels, invisible to a person, change the answer. For language models it's instructions hidden in a text.

## When deep learning isn't needed

- The data is a table: begin with boosting.
- There are a few hundred examples, and there's no suitable ready model.
- Each decision has to be explained in words to a client or a court.
- A rule of ten lines solves 95% of cases.

An engineer is valued not for the most complicated model but for the simplest one that solves the task.

## What next

- **LLM Engineering**: APIs, prompts, structured answers, evaluation.
- **RAG**: search by embeddings and answers based on documents.
- **Agents**: models that use tools.

You now know what's inside of them, so limits like the length of the context, the price per token or a wrong letter count won't be magic any more.

"The dog bit the man" and "the man bit the dog" consist of the same words. The mean of the vectors doesn't see the difference. A network is needed that reads **in order**.

## One cell, many steps

A **recurrent network** (RNN) reads words one by one and keeps a **state**, a vector with everything it has understood so far:

```text
h = tanh(x @ W + h @ U + b)
```

```python
import numpy as np

rng = np.random.default_rng(1)
W, U = rng.normal(size=(3, 4)), rng.normal(0, 0.5, (4, 4))
words = {"dog": [1, 0, 0], "bit": [0, 1, 0], "man": [0, 0, 1]}

def read(text):
    h = np.zeros(4)
    for word in text.split():
        h = np.tanh(np.array(words[word]) @ W + h @ U)
    return h.round(2)

print(read("dog bit man"))
print(read("man bit dog"))
```

```text
[-0.75 -0.48 -0.73  0.3 ]
[-0.37  0.41 -0.11 -0.93]
```

The weights are the same at each step, so the text may have any length. From the last state one can predict a class, and from each one the next word: this is how the first neural language models were made.

## The short memory

Training goes back through all the steps (**backpropagation through time**), and at each one the gradient is multiplied by the same matrix:

```python
for factor in (0.8, 1.0, 1.2):
    print(f"factor {factor}: after 10 steps {factor**10:.2g}, after 50 {factor**50:.2g}, after 100 {factor**100:.2g}")
```

```text
factor 0.8: after 10 steps 0.11, after 50 1.4e-05, after 100 2e-10
factor 1.0: after 10 steps 1, after 50 1, after 100 1
factor 1.2: after 10 steps 6.2, after 50 9.1e+03, after 100 8.3e+07
```

The gradient either fades or explodes. An explosion is cured by clipping, but fading means that the network doesn't learn to connect words that are far apart: "The **keys** that I left yesterday on the table by the window **are** gone".

## LSTM and GRU

An **LSTM** (1997) has a separate memory `c`, which is changed not by multiplication but mostly by **addition**. It's controlled by **gates**, small layers with a sigmoid that give numbers from 0 to 1:

- **forget**: how much of the old memory to keep;
- **input**: how much of the new to write down;
- **output**: how much to show outside.

If the forget gate is open, the memory goes through a hundred steps nearly unchanged, and the gradient along with it. Do you recognize the idea? It's the same path without multiplications as in residual connections.

A **GRU** is a simplified version with two gates. For about twenty years these networks translated, recognized speech and wrote captions.

```python
lstm = nn.LSTM(input_size=128, hidden_size=256, batch_first=True)
outputs, (h, c) = lstm(x)            # x: (batch, words, 128); outputs: (batch, words, 256)
```

## The bottleneck

A translator consisted of two networks: an **encoder** read the sentence and squeezed it into one vector, and a **decoder** unrolled the translation out of it. However long the sentence was, the vector was the same size. The quality fell sharply after twenty words.

In 2014 the decoder was allowed to look at **all** the states of the encoder and to choose at each step which are more important. This is **attention**. And in 2017 the article "Attention Is All You Need" showed that recurrence isn't needed at all.

## Why transformers won

| | Recurrent network | Transformer |
| --- | --- | --- |
| Words | one after another, each waits for the previous one | all at once |
| A connection of far words | through all the steps between them | direct |
| Memory at work | one state of a fixed size | grows with the length of the text |
| Length twice as large | twice the work | four times the work of attention |

The first row decided everything: a graphics card likes to do thousands of operations at once, and an RNN made it wait. Transformers could be trained on the whole internet.

The last two rows are the strong side of recurrence. So the idea is coming back: state space models (**Mamba**) and hybrids read long texts with a fixed memory, but are trained in parallel. And small LSTMs still work in devices, in forecasts and wherever data arrives one value at a time.

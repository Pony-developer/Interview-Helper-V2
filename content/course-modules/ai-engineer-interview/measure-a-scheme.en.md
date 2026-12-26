At an interview you draw boxes. Here the boxes can be counted: how long an answer takes, how often it's successful, what it costs.

A scheme is made of nested tuples:

- `("step", name, seconds, success, cents)`: one step: its time, the probability of success, and the price;
- `("seq", a, b, …)`: one after another. The next one starts only if the previous one succeeded;
- `("all", a, b, …)`: at the same time; all of them are needed;
- `("or", a, b, …)`: a spare way: the next one starts only if the previous one failed;
- `("cache", share, a)`: with the probability `share` the answer is found in a cache: instantly, for free, successfully; otherwise `a`.

`measure(scheme)`: a triple `(time, success, price)`, the average ones, not rounded. Think over for each kind which steps will really be performed:

- `seq`: the time and the price of each next step are multiplied by the probability that all those before it succeeded;
- `all`: the time of the longest, the price of all, the product of the probabilities;
- `or`: the time and the price of each next one are multiplied by the probability that all those before it failed.

An unknown kind is a `ValueError` with its name.

`names(scheme)`: a list of the names of all the steps in the order of their appearance, without repetitions.

`choose(schemes, seconds, success)`: `schemes` is a dictionary: a name → a scheme. The name of the cheapest one whose average time isn't greater than `seconds` and whose success is at least `success`; if there are none, `None`. If the prices are equal, the faster one.

## Expected output

```text
step  1.00 s, 0.9000, 2.000 cents
seq   3.70 s, 0.7200, 2.900 cents
all   3.00 s, 0.7200, 3.000 cents
or    1.30 s, 0.9800, 2.100 cents
or    1.11 s, 0.9990, 2.220 cents
cache 2.25 s, 0.8500, 0.750 cents
seq   1.79 s, 0.9310, 3.080 cents
ValueError: unknown kind: maybe
simple: 4.46 s, 0.9593, 1.415 cents
two searches: 4.45 s, 0.9584, 1.414 cents
with a spare: 4.65 s, 0.9975, 1.477 cents
a cascade: 2.41 s, 0.9988, 0.324 cents
a cascade with a cache: 1.75 s, 0.9989, 0.230 cents
steps: ['guard', 'vectors', 'words', 'large', 'spare'] ['a']
up to 5 s, from 0.95: a cascade with a cache
up to 5 s, from 0.998: a cascade with a cache
up to 1 s, from 0.9: None
up to 10 s, from 0.9999: None
without the cache: a cascade
```

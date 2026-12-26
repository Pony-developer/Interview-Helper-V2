We usually know one direction and need the other. How often a detector flags AI texts can be measured. What you want to know is: this text was flagged; was it written by AI? **Bayes' theorem** turns the condition around:

```text
P(H | E) = P(E | H) · P(H) / P(E)
```

- `H` is a hypothesis: "written by AI"; `E` is the evidence: "flagged";
- `P(H)` is the **prior**: what we thought before the evidence;
- `P(E | H)` is the **likelihood**: how well the hypothesis explains the evidence;
- `P(H | E)` is the **posterior**: what we think after it.

`P(E)` is computed by total probability: `P(E | H)·P(H) + P(E | not H)·P(not H)`.

## Count people, not percentages

A detector catches 90% of AI texts and wrongly flags 5% of human ones. It sounds reliable. But among the essays of a school only 2% are written by AI:

```python
essays = 10_000
ai = essays * 0.02
human = essays - ai

caught = ai * 0.90
false_alarms = human * 0.05
print(f"{ai:.0f} AI texts, {caught:.0f} caught; {human:.0f} human texts, {false_alarms:.0f} flagged by mistake")
print("P(AI | flagged) =", round(caught / (caught + false_alarms), 2))
```

```text
200 AI texts, 180 caught; 9800 human texts, 490 flagged by mistake
P(AI | flagged) = 0.27
```

Three of four accused students are innocent. The detector is the same, but the event is rare, so the few per cent of mistakes among many honest essays outweigh the real cases. Forgetting about the prior is called the **base rate fallacy**. It concerns every search for something rare: fraud, illness, a security incident, a toxic message.

Two ways out are to apply the test only where the prior is higher, and to demand more evidence.

## Step by step

The posterior becomes the prior for the next piece of evidence. A convenient form uses **odds**, "for to against":

```text
odds after = odds before · P(E | H) / P(E | not H)
```

```python
odds = 0.02 / 0.98
ratio = 0.90 / 0.05                      # how much one alarm changes the odds
for evidence in range(1, 4):
    odds *= ratio
    print(evidence, "independent alarms:", round(odds / (1 + odds), 3))
```

```text
1 independent alarms: 0.269
2 independent alarms: 0.869
3 independent alarms: 0.992
```

The evidence must be independent. The same detector run three times on the same text isn't three pieces of evidence.

## A classifier

To classify a text, compare the hypotheses "spam" and "not spam". **Naive Bayes** naively supposes that the words are independent if the class is known:

```text
P(spam | words) ∝ P(spam) · P(word₁ | spam) · P(word₂ | spam) · …
```

`∝` means "proportional to": `P(words)` is the same for all classes, so it's enough to compute the right-hand sides and divide them by their sum. The probabilities of words are simply counted in the examples. It's an old method, but it's trained in a moment and makes an excellent baseline, with which more complicated ones are compared.

Two details matter in practice:

- **smoothing**: add 1 to every count, otherwise one new word makes the whole product zero;
- **logarithms**: add `log P` instead of multiplying, otherwise a long text gives zero.

You'll write such a filter in the second practice.

## Thinking like Bayes

- How likely was it **before** the evidence?
- How likely is this evidence if I'm **wrong**?
- Strong claims need strong evidence, but evidence should move you at least a little.

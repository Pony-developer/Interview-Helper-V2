A colleague corrected one sentence in the prompt and pressed "merge". The ordinary tests are green: the code works. An hour later the assistant answers Ukrainian clients in English. Ordinary tests didn't check that, and so they're not enough.

## Layers of tests

From the quickest to the most expensive:

| Layer | What it checks | When |
|---|---|---|
| Ordinary tests | the code, with a scripted model | on each change |
| Checks of data | types, gaps, ranges, duplicates | before training and before loading |
| Checks of contracts | does the model accept such input and return such output | on each change |
| A quick set | 20–50 cases with a real model | on a change of the prompt, the model or the tools |
| The full set | hundreds of cases, a judge, several launches | before a release and every night |
| Checks of behaviour | what shouldn't change the answer and what should | before a release |

The first three cost nothing and take seconds, and they catch most of the stupid mistakes. Don't call a real model where a scripted one is enough: you'll save money, and the tests won't fail because of somebody else's servers.

## Checks of behaviour

Not every check needs a right answer. Often it's enough to know how the answers must **relate**:

```python
def minutes(order):                        # our model: a formula instead of a real one
    return 12 + 3.1 * order["km"] + (8 if order["rain"] else 0) + 0.01 * len(order["restaurant"])

order = {"km": 4, "rain": False, "restaurant": "Borshch"}
base = minutes(order)
print("farther is not quicker:     ", minutes({**order, "km": 8}) >= base)
print("rain doesn't speed it up:   ", minutes({**order, "rain": True}) >= base)
print("the name changes nothing:   ", minutes({**order, "restaurant": "Borshch and Friends"}) == base)
```

```text
farther is not quicker:      True
rain doesn't speed it up:    True
the name changes nothing:    False
```

The third check has found a leak: the length of the name affects the time. For an assistant the same is done with texts: the same question with a typo, in lower case, with a different client's name should get the same answer in essence.

## A gate for a release

A **gate** is a program that compares the candidate with the current version and says "yes", "no" or "call a person". The rules are written down **before** anyone sees the results, otherwise they'll always be bent a little in favour of a version that people are fond of.

A sensible set of rules:

1. All the cases have been run. A case that's disappeared is a refusal and not "never mind".
2. Not one **critical** case has broken: money, health, personal data.
3. There aren't noticeably more broken cases than fixed ones.
4. The price and the time haven't grown by more than 20%. If they have, a person decides: maybe the quality is worth it.

## Shaky tests

The same case may pass now and fail in a minute. If the gate is red for no reason, in a week people will begin to press "launch again" without looking, and it might as well not exist. So:

- repeat only the failed cases, two more times, and count by majority;
- don't demand 100%: demand "no worse than the current one";
- write down which cases are shaky, and repair them: often it's the condition that's unclear;
- a check by code is steadier than a check by a judge.

## The pipeline as a whole

> a change → ordinary tests → a quick set → review → the full set → the registry → a careful release

With classic models there's one more way to start it: not a change of the code but **new data**. Training on a schedule goes through the same gate. This is called *continuous training*, and the gate is needed there more than anywhere else, since no person is looking.

And one more habit: launch the full set at night **even without changes**. If yesterday it was 91%, and today it's 84%, though nobody touched anything, then something outside has changed, and you've found out before the clients did.

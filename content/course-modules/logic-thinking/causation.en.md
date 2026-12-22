## After it, therefore because of it?

> We deployed at 14:00. At 14:05 the errors started. So the deployment is to blame.

Perhaps! But it's a hypothesis, not a proof. The name of the fallacy is *post hoc ergo propter hoc*. At 14:05 a marketing email may have gone out as well.

If A and B occur together, there are always several explanations:

| Explanation | Example |
|---|---|
| A causes B | more load → slower answers |
| **B causes A** | slower answers → users click again → more load |
| **C causes both** (a *confounder*) | ice cream sales and sunburn; both because of summer |
| **selection** | we only look at cases that were already filtered |
| **chance** | among 1,000 metrics, some always move together |

Go through this list each time you read a chart with two lines.

## Confounders

"Teams that write more tests have more bugs." So don't test? Or: large, difficult projects have both more tests *and* more bugs.

"Users who opened the tutorial stay longer." Does the tutorial help? Or do interested people do both? If you force everyone through the tutorial, perhaps nothing changes.

The question: *is there something that could influence both?*

## Simpson's paradox

Which server configuration is better?

| | A | B |
|---|---|---|
| small requests | 81 of 87 OK (**93%**) | 234 of 270 (87%) |
| large requests | 192 of 263 OK (**73%**) | 55 of 80 (69%) |
| **total** | 273 of 350 (78%) | 289 of 350 (**83%**) |

A is better for small requests *and* for large ones, and yet worse in total! A simply got most of the large, difficult requests. The total compares apples with oranges.

So when a total surprises you, split it: by size, country, device, version. And if somebody shows you a total, ask whether the *mix* was the same.

## Selection

During the Second World War, returning bombers were examined: where are the most holes? In the wings and the fuselage. So should those be armoured? The statistician Abraham Wald said: the **engines**. The aeroplanes hit there hadn't come back.

That's **survivorship bias**, and it's all around us:

- "Our users love feature X", says the survey among those who are still users.
- "Successful founders dropped out of university." We don't see the unsuccessful ones who did.
- "The average response time is fine", measured only over requests that got a response. The timeouts are missing.
- "This old code has never caused trouble." Nobody has touched it.

Ask: **who or what isn't in my data, and why?**

## How to show a cause

The gold standard is the **experiment**: split at random, change only one thing, compare. Randomness spreads all confounders evenly over both groups, even the ones you don't know. That's the reason for A/B tests and for releasing to a random 5% first. (Release it to *employees* first, and you learn something about employees.)

In a single system you can do even better:

1. **Switch it on and off.** Error with the change, none without, back again with it. Three switches convince more than any chart.
2. **Dose.** Does twice the load give twice the effect?
3. **Mechanism.** Can you name each step from the cause to the effect, and see it in the logs? "A deploys → the connection pool shrinks to 5 → requests queue → timeouts."
4. **Order in time.** An effect that begins before its cause isn't one. Look closely: is it the same clock?
5. **The counterfactual.** Would B have happened *without* A as well? Compare with the servers that didn't get the deployment.

## Regression to the mean

After a terrible week, the next one is usually better, whatever you do. Extreme values are partly luck, and luck doesn't last. So any measure introduced after the worst week "works". And praise after a brilliant day seems to do harm, because the next is more ordinary.

If you react to extremes, you need a comparison group, or patience.

## Summary

- For "A with B", think of five explanations: A→B, B→A, C→both, selection, chance.
- Totals can mislead if the mix differs. Split them.
- Ask what's missing from the data.
- Causes are shown by switching on and off, by random comparison, and by a visible mechanism.

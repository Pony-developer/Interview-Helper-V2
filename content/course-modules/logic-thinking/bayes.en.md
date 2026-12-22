## The alarm rings. How worried should you be?

> One request in 1,000 is an attack. A detector recognises 99% of attacks. For normal requests it gives a false alarm in 2% of cases. It has just sounded an alarm. How likely is an attack?

Most people say 98% or 99%. Count with 100,000 requests:

| | attack | normal | total |
|---|---|---|---|
| requests | 100 | 99,900 | 100,000 |
| **alarm** | 99 | 1,998 | **2,097** |

99 of 2,097 alarms are real: **about 5%**. Nineteen out of twenty are false, although the detector is "99% accurate".

The reason: normal requests are so numerous that even 2% of them outweigh all attacks. Forgetting how rare something is to begin with is called **base-rate neglect**.

## Count people, not percentages

The best technique isn't a formula. Take a large round number of cases and split it up, as in the table. It works every time, you can do it on a napkin, and others can follow.

The formula, for completeness (**Bayes' theorem**):

P(H | E) = P(E | H) · P(H) / P(E)

H is the hypothesis, E the evidence, P(H) the **prior**: what you believed before. P(H | E) is the **posterior**: what you should believe now.

## Odds: Bayes in your head

A shorter form with odds:

> **new odds = old odds × likelihood ratio**

The *likelihood ratio* says how much more often the evidence appears if H is true than if it isn't. In the example: 0.99 / 0.02 ≈ 50. The old odds: 1 : 999. New: 50 : 999 ≈ 1 : 20. That's 5%.

What this teaches:

- Evidence is **strong** if it's common under H and *rare otherwise*. "The user is angry" fits every hypothesis; ratio 1; it changes nothing.
- "Consistent with my hypothesis" isn't enough. Ask: **how often would I see this if I were wrong?**
- A second *independent* alarm multiplies again by 50: 50 : 20, over 70%. That's why you repeat a test before acting on it.

## Updating

Bayes describes how a reasonable person changes their mind: not at all without evidence, a little with weak evidence, a lot with strong evidence.

> A test is red. Is there a bug in your change?

It depends on the prior and on the test:

- The test is red in 1 of 100 runs without a reason; your change touched exactly this code. A bug, almost certainly.
- The test is red in 30% of all runs; you changed a text in the README. Almost certainly not.

The same red light, two different conclusions, and both correct. People who say "it's just flaky" and people who say "red is red" both leave out half.

A side effect: a team that's used to flaky tests has *trained itself* to ignore red ones. The likelihood ratio of its alarm has fallen to 1.

## Where it matters

- **Alarms.** Before you add one, estimate: how rare is the event, how many false alarms per day? An alarm that's false 19 times out of 20 will be muted by Friday.
- **Rare bugs.** "A cosmic ray flipped a bit" explains the observation perfectly. The prior is tiny; check the other explanations first. ("When you hear hoofbeats, think of horses, not zebras.")
- **Security checks, spam filters, medical tests.** Always the same table.
- **Hiring.** A test that good people pass in 90% of cases and weaker ones in 40% has a ratio of only 2.25. One good answer proves little. Several independent observations prove more.

## Extreme beliefs

If you give a hypothesis a prior of exactly 0, no evidence can ever change it: 0 times anything is 0. "It *can't* be the database" is such a zero. Say "I'd be very surprised", and leave the door open a crack.

## Summary

- Rare events make even good tests mostly wrong. Count cases in a table.
- New odds = old odds × how much better the evidence fits H than not-H.
- Ask how often you'd see this if you were wrong.
- Never set a prior to 0 or 1.

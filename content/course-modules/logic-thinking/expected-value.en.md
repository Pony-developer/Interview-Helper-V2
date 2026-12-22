## The average of what could happen

> A cache answers in 5 ms if the entry is there (90% of cases), otherwise it takes 105 ms. How long does it take on average?

0.9 · 5 + 0.1 · 105 = 4.5 + 10.5 = **15 ms**.

The **expected value**: each result times its probability, added up. It's what you get on average over many repetitions, and not necessarily a result that ever occurs. No request takes 15 ms.

The example also shows where the time goes: the 10% of misses cost more than twice as much as the 90% of hits. If you raise the hit rate from 90% to 95%, the average falls to 10 ms. Halving the hit time brings only 2.25 ms. *Optimise the term that contributes most.*

## Useful facts

**Expected values add up**, even if the events depend on each other. 1,000 requests with an average of 15 ms: 15 seconds of work in total.

**Waiting for a success.** If something works with probability p, you need **1/p** attempts on average. An event with 10%: 10 attempts. A request that fails in 20% of cases and is repeated until it works: 1/0.8 = 1.25 attempts, so 25% more load.

**Repetition helps quickly.** Three attempts, each failing with 20%: all three fail with 0.2³ = 0.8%. (If failures are independent! During an outage they aren't, and the repetitions only make it worse.)

## Decisions

> Migration by hand: 2 hours, but with a 10% risk of an error that costs 40 hours. With a script: 5 hours, 1% risk of the same error.

By hand: 2 + 0.1 · 40 = 6. Script: 5 + 0.01 · 40 = 5.4. The script is better on average, and will be used again.

The numbers are estimates. The calculation still helps, since it shows *what the decision depends on*. If the error cost only 10 hours, it would be 3 against 5.1: by hand. So the discussion should be about the cost of the error, and not about taste.

## When the average deceives

**1. Ruin.** A bet that wins on average but can destroy you with 1% isn't a good bet, if you make it every week. After a year the chance of being gone is 1 − 0.99⁵² ≈ 41%. Expected value assumes that you can keep playing. *Irreversible* outcomes (data gone, trust lost, company bankrupt) need a limit, not an average.

**2. Skewed distributions.** Nine requests take 10 ms, one takes 2,000. Average: 209 ms, a time that nobody experiences. That's why latency is given in percentiles: p50 = 10 ms, p99 = 2,000 ms.

And percentiles don't add up. If a page makes 20 requests, each slower than its p95 in 5% of cases, then 1 − 0.95²⁰ ≈ **64%** of pages have at least one slow request. The rare slow answer is the normal case for the user.

**3. The value of the average ≠ the average of the values.** Someone drives 60 km at 30 km/h and the same way back at 60 km/h. Average speed? Not 45. 120 km in 3 hours: **40**. The slow part counts more because it takes longer. For rates (km/h, requests/s, hit rates of groups of different sizes) go back to the totals.

**4. Small samples.** The smallest schools have the best results in the country. They also have the worst. Small groups fluctuate more. "100% of our enterprise customers are satisfied" (there are two).

## Insurance thinking

Tests, backups, reviews and monitoring cost something each day and pay off seldom. Their expected value: *probability × damage avoided − cost*. That makes sensible differences: a backup that's restored on trial once a month for the customers' data; no backup for something that can be regenerated in ten minutes.

## Information has a value too

Two solutions, unclear which is better. An experiment costs 2 days, a wrong choice 30 days, and you'd be wrong with 40%. Without the experiment: 0.4 · 30 = 12 days expected loss. So up to 12 days of experimenting would be worthwhile. **If a wrong decision is expensive and uncertainty is large, buy information first.** If it's cheap to reverse, decide now.

## Summary

- Expected value: results times probabilities. Look for the biggest term.
- On average 1/p attempts until a success.
- Not enough for ruin, skewed distributions and small samples.
- Uncertainty × cost of an error = how much an experiment may cost.

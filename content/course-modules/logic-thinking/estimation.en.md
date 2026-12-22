## How many piano tuners are there in Chicago?

The physicist Enrico Fermi liked such questions. Nobody knows the answer, but you can work out its order of magnitude: break it into factors you *can* estimate, and multiply. In a system design interview and in everyday work you need the same skill: does it fit on one server, or do we need a hundred?

## The method

1. **Break it down** into a product of simple factors.
2. **Estimate** each generously rounded: 1, 3, 10, 30, 100…
3. **Multiply** with powers of ten.
4. **Check** in a second way, or against something known.

> How much storage does a chat need in a year?

- 1 million users, of whom 30% are active per day → 3 · 10⁵
- 40 messages each → about 10⁷ messages per day
- 100 bytes of text + metadata ≈ 300 bytes → 3 · 10⁹ bytes = 3 GB per day
- times 365 → about 1 TB per year

One terabyte: a single disk. No sharding needed for the text. (Photos: 1 in 20 messages, 500 KB each → 250 GB per day. *That's* the problem to talk about.)

Errors in the factors partly cancel: some are too high, others too low. With five factors each off by a factor of 2, the result is typically off by 3–5 and not by 32. For deciding between "one server" and "a hundred" that's plenty.

## Numbers to know by heart

| | |
|---|---|
| seconds in a day | 86,400 ≈ 10⁵ |
| seconds in a year | ≈ 3 · 10⁷ |
| 1 million per day | ≈ 12 per second |
| 2¹⁰, 2²⁰, 2³⁰ | thousand, million, billion |
| memory access | 100 ns |
| read 1 MB from SSD | ≈ 1 ms or less |
| round trip in the same data centre | 0.5 ms |
| round trip Europe–USA | 100 ms |
| a simple database query by index | 1 ms |

The third line is worth remembering: "a million a day" sounds like a lot and is 12 per second. Peak load: 3–10 times the average.

## Ranges, not numbers

An estimate without a range pretends to know. "About 40 hours" says less than "between 20 and 80, most likely 40".

Ask yourself: *what would be so low that I'd be surprised? So high?* If you're asked for a 90% range, the truth should be inside in 9 of 10 cases. Nearly everyone's ranges are far too narrow; the first exercise in calibration is a shock for most. You can train it: write down your estimates, compare them with the results, and see how often the truth lay outside.

For lower and upper bounds, take the **geometric** mean: between 10 and 1,000, the middle is 100, not 505. (Multiply and take the root: √(10 · 1000) = 100.)

## Planning

Tasks take longer than expected, even if you know that they take longer than expected (*Hofstadter's law*). The reason is simple: in your head you see the one way in which everything goes well, and a hundred ways in which something goes wrong are only summed up as "unlikely".

What helps:

- **The outside view.** Not "how long will this take?" but "how long did the last five things of this kind take?" The history already contains the surprises.
- **Cut it up.** Many small estimates are better than one large one, and forgotten parts become visible (tests, review, deployment, the migration, holidays).
- **Watch out for the maximum.** Three teams each finish on time with 80%. All three on time: 0.8³ ≈ 51%. A project ends with its *slowest* part, so the expected end is later than each single expected end.

## Is that plausible?

Use estimates as a filter for claims by others:

> "Our app saves each user 2 hours a day." The average user opens it for 10 minutes a day. So every minute in the app would have to save 12 minutes elsewhere. For a calendar? Hardly.

> "The import processes 10 million rows in 2 seconds, one INSERT each." 5 million per second, and a round trip takes 0.5 ms. Impossible one by one.

Thirty seconds of calculating saves you from passing on nonsense. It's a kindness to your own bug reports too: "0 ms" and "4 billion users" are measurement errors.

## Summary

- Factors, powers of ten, a second way to check.
- One million per day ≈ 12 per second.
- Give ranges; yours are probably too narrow.
- For plans, look at how long similar things really took.

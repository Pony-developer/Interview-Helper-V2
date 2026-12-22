## You can't test every number

An input `age` has more possible values than you have time. But the program doesn't treat them all differently. It has a few **classes** in which everything behaves the same:

> Under 7: free. 7 to 17: half price. 18 and over: full price. Negative or above 150: error.

| Class | Range | Result |
|---|---|---|
| too small | … −1 | error |
| free | 0 … 6 | free |
| half | 7 … 17 | half |
| full | 18 … 150 | full |
| too large | 151 … | error |

That's an equivalence relation, "is treated the same", with five classes. One representative of each is the minimum.

## Bugs live at the border

Nobody writes the wrong code for 40. People write `>` in place of `>=`. So test both sides of each border:

−1, 0 · 6, 7 · 17, 18 · 150, 151

Eight tests instead of 152, and each of the typical mistakes is caught. For whole numbers, the border lies *between* two neighbours; test both. For prices in cents, the neighbour of 50.00 is 50.01. For timestamps it's a millisecond.

A test in the middle of a class (say, 40) catches errors that aren't about borders, such as swapped results.

## Finding a separating input

Two versions of a condition look similar. Which input tells them apart?

- `x > 10` and `x >= 10`: only 10.
- `x % 2 === 1` and `x % 2 !== 0`: −3, because in JavaScript −3 % 2 is −1.
- `s.length > 0` and `s.trim().length > 0`: a string of spaces.

It's the same question as "when do the two readings differ?" in module 1. A test that both versions pass tells you nothing about which one is right.

This gives a sharp way to judge a test suite: **mutation testing**. Change `>` to `>=` in the code. Does any test go red? If not, no test looks at that border. Tools do it automatically.

## Classes you'll forget

| Type | Classes worth a test |
|---|---|
| number | 0, negative, very large, fraction, `NaN` |
| string | empty, one character, only spaces, very long, emoji and accents, leading zeros |
| list | empty, one element, two, many; duplicates; already sorted |
| date | end of month, 29 February, the clock change, another time zone, the same day |
| file | missing, empty, not readable, enormous |
| user | not signed in, signed in twice, lost the right a second ago |

Zero, one and many are nearly always three different classes. A good reflex for every loop and every query.

## Combinations

Three inputs with 5 classes each give 125 combinations. Do you need all of them?

Studies of real failures found that most are triggered by one input value or by the combination of *two*. So **pairwise testing** covers each *pair* of values at least once. For ten yes/no options, that's about 6–10 tests instead of 1,024. Tools generate such sets.

Use full combinations for the core rule (the decision table), and pairs for the rest: browser × language × plan.

An error class is different: test **one wrong input at a time**. If you send a negative age *and* an empty name, the first error can hide the second.

## Half-open again

> Reports for January: from 1 January to 31 January.

With `date >= '2027-01-01' AND date <= '2027-01-31'`, everything that happened on the 31st after midnight is lost, because `'2027-01-31'` means 00:00. The half-open range has no such edge:

```sql
WHERE created_at >= '2027-01-01' AND created_at < '2027-02-01'
```

Consecutive months fit together without a gap or an overlap, which is one more way of saying that the classes form a partition: every moment belongs to exactly one.

## Summary

- Divide the input into classes that are treated alike; test one of each.
- Test both neighbours at every border.
- Find the input that separates the right version from the nearly right one.
- Prefer half-open ranges: no gaps, no overlaps.

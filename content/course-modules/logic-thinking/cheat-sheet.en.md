## Logic

| | |
|---|---|
| p → q | ¬p ∨ q; false only for p, ¬q |
| contrapositive | ¬q → ¬p, equivalent |
| converse, inverse | q → p, ¬p → ¬q: **not** equivalent |
| only if | what follows is necessary: "p only if q" = p → q |
| unless | "p unless q" = ¬q → p |
| De Morgan | ¬(p ∧ q) = ¬p ∨ ¬q; ¬(p ∨ q) = ¬p ∧ ¬q |
| absorption | p ∨ (p ∧ q) = p |
| "every A is B" | ∀x (A → B); its negation: some A isn't B |
| "some A is B" | ∃x (A ∧ B) |
| empty list | every: true, some: false |
| ∃y ∀x | one for all, stronger than ∀x ∃y |
| SQL NULL | compares as unknown; WHERE keeps only true; beware of NOT IN |

## Proving

- Valid = no case with true premises and a false conclusion. Sound = valid + true premises.
- "Every": one counterexample refutes it. "Some": one example proves it.
- Direct · contraposition · contradiction · cases · induction.
- Induction: smallest case + from n to n + 1. Recursion: trust the smaller call.

## Programs

- Contract: precondition → postcondition. Replace safely: demand less, promise more.
- Loop: invariant (true before, kept in each round) + variant (falls in each round, has a floor).
- Half-open ranges [a, b): length b − a, no overlaps.
- Test both sides of each border: 0, 1, many; null; duplicates.
- Decision table: count the combinations, close the gaps, resolve overlaps.
- States instead of flags. What the type can't express needn't be checked.

## Solving problems

1. Understand (own words, example, questions). 2. Plan. 3. Do it. 4. Look back.

Stuck? Smaller case · drop a condition · backwards · brute force and its waste · draw it · invariant or parity · unused condition.

| n | affordable |
|---|---|
| 20 | 2ⁿ |
| 5,000 | n² |
| 10⁶ | n log n |

Greedy: counterexample or exchange argument. Dynamic programming: state, last decision, base case. Lower bound: k yes/no questions separate 2ᵏ cases.

## Debugging

- Observation ≠ interpretation. What's different where it works?
- Three hypotheses; for each a prediction that could fail; one change at a time.
- Halve: where is it still right? Check both ends first.
- A with B: A→B, B→A, C→both, selection, chance.
- Fixed = a test that failed before + an explanation with no leftovers.

## Uncertainty

- At least one = 1 − P(none). Collisions after about √N.
- Rare event + good test = mostly false alarms. Count with 100,000 cases.
- New odds = old odds × (how often under H / how often otherwise).
- Expected value = Σ probability × value; but watch out for ruin and long tails.
- 1 million per day ≈ 12 per second. A day ≈ 10⁵ seconds.

## Arguing and deciding

- Claim, grounds, warrant. Conclusion first.
- Dispute about facts, words, predictions or values?
- Build the steel man. Find out why the fence is there.
- Reversible: decide quickly. Irreversible: three options, pre-mortem, write it down.
- And then what? What does it cost? What would change my mind?

## Five questions for every day

1. **What exactly** is claimed?
2. **For which case** would it be false?
3. **What do I know, and what do I only assume?**
4. **What else** could explain it?
5. **How would I notice** that I'm wrong?

If you keep only one of them, keep the second.

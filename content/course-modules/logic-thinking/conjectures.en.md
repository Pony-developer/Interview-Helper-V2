## From examples to a rule

Proofs come last. Before that comes guessing: you look at small cases, see a pattern, form a **conjecture**, and try to destroy it.

How many regions do you get by joining n points on a circle with straight lines?

| n | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| regions | 1 | 2 | 4 | 8 | 16 | ? |

Everybody says 32. It's **31**. Five confirmations, a beautiful rule, and it's wrong. (The true formula is (n⁴ − 6n³ + 23n² − 18n + 24)/24, and no pattern in the first five numbers hints at it.)

This happens to programmers under another name: "it works for all my examples".

## The cycle

1. **Collect** small cases carefully, starting at 0 or 1.
2. **Guess** a rule. Write it down precisely.
3. **Attack** it: choose the cases where it's most likely to fail.
4. If it fails, keep the counterexample and change the rule. If it survives, look for a **reason**.
5. The reason, written properly, is the proof.

Step 3 is the unnatural one. We like to test cases that should fit. In a famous experiment, people had to find a hidden rule for number triples. They were told that 2, 4, 6 fits. Most guessed "even numbers going up", tested 8, 10, 12 and 20, 22, 24, heard "yes", and were confident. The rule was simply "increasing". Nobody who asks only for confirmation can find that out; a single test of 1, 2, 3 would have. You'll get to play this in module 13.

## Choosing cases that hurt

| Kind | Examples |
|---|---|
| the smallest | 0, 1, empty list, empty string |
| the edges | first, last, exactly at the limit, one above it |
| equal things | all the same, two duplicates |
| sorted, reversed | already in order, exactly the wrong way round |
| negative and huge | −1, overflow, 10⁹ |
| degenerate | a tree that's a list, a triangle with zero area |
| coincidences | x = y, start = end, the element is itself the target |

## Repairing a conjecture

A counterexample is information. Suppose the claim is "x² > x for every x", and you find 0. You can:

- **restrict the domain:** x² > x for every *integer* except 0 and 1. (And for real numbers? Try ½.)
- **weaken the conclusion:** x² ≥ x for every integer.
- **drop it.**

Don't simply exclude the counterexample ("for every x except 0") without looking for its family. It's the same as fixing a bug with `if (x === 0) return` without asking what the zero had in common with ½. A patch that names one value deserves suspicion.

## Let the computer attack

```js
function counterexample(claim, inputs) {
  return inputs.find((x) => !claim(x));
}

const isPrime = (n) => n > 1 && !Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).some((d) => n % d === 0);
counterexample((n) => isPrime(n * n + n + 41), Array.from({ length: 100 }, (_, i) => i));   // 40
```

A brute-force solution that's slow but obviously right is a wonderful enemy for a clever fast one: generate small random inputs, compare the two, and print the first difference. Competitive programmers call it a *stress test*. It finds in seconds what you would search for all evening.

## Heuristic isn't proved, and that's fine

You won't prove everything. But know which of the three you have:

| Status | You may say |
|---|---|
| a guess from examples | "it looks as if…" |
| a rule that survived a serious attack | "I couldn't find a counterexample among…" |
| a proof | "it's always so, because…" |

## Summary

- Patterns in small cases suggest; they don't prove.
- Test where your rule would fail, not where it would succeed.
- A counterexample has a family: find what it stands for.
- Compare the clever solution with a simple one on random small inputs.

## A function is a promise about pairs

A **function** f: A → B gives each element of A **exactly one** element of B. As a relation: every x has an arrow, and no x has two.

Programmers' functions are often less than that:

- `parseInt("abc")`: no meaningful result for some inputs. A **partial** function, defined on only a part of A.
- `Math.random()`, `Date.now()`: different results for the same input. Not functions of their arguments at all; a hidden input is involved.

That's what "pure" means: the result depends on nothing but the arguments. A pure function can be cached, tested with a table and called in any order.

You can turn a partial function into a total one in two ways: narrow the input ("only non-empty lists") or widen the output ("a number or `null`"). Module 9 returns to that choice.

## Three properties

| Name | Meaning | Test |
|---|---|---|
| **injective** (one-to-one) | different inputs give different outputs | f(x) = f(y) → x = y |
| **surjective** (onto) | every element of B is hit | ∀b ∃a f(a) = b |
| **bijective** | both: a perfect pairing | f has an inverse |

**A function can be undone only if it's injective.** If two inputs give the same output, the information about which one it was is lost.

| Function | Injective? | So |
|---|---|---|
| encrypt with a fixed key | yes | can be decrypted |
| lossless compression | yes | can be unpacked |
| JPEG, rounding, lower-casing | no | the original can't be restored |
| a hash into 64 bits | no | collisions exist |
| user → email | should be | needs a unique index |

A unique index is an injectivity check, `NOT NULL` makes a function total, and a foreign key guarantees that the target exists. Database constraints are statements about functions.

## The pigeonhole principle

> If n + 1 pigeons sit in n holes, some hole contains at least two.

More generally: n items in m boxes put at least ⌈n/m⌉ in one of the boxes. In terms of functions: if |A| > |B|, no function A → B is injective.

It's almost too obvious to state, and it settles arguments that otherwise go on for ever:

- **Hash collisions can't be avoided.** There are more possible strings than 64-bit numbers. A good hash makes collisions rare, never impossible.
- **No lossless compressor shrinks every file.** There are 2ⁿ files of n bits, and only 2ⁿ − 1 shorter ones. Somebody's file must stay the same or grow. If a start-up claims otherwise, you don't need to read the code.
- **Among 13 people, two were born in the same month.** Among 367, two share a birthday, guaranteed. (That 23 are enough for a *probable* match is another story; see module 14.)
- **Any process with finitely many states that runs long enough repeats a state.** That's why every pseudorandom generator has a period, and why a deterministic program with a finite memory that never stops is in a loop.
- **IDs run out.** 6 characters from a 62-letter alphabet: 62⁶ ≈ 57 billion short links. Enough? Compute it.

The principle tells you *that* a collision exists, not *where*. It's an existence proof without an example.

### Using it in puzzles

> In a drawer are 10 black and 10 white socks. How many must you take in the dark to be sure of a pair?

Holes: colours (2). Pigeons: socks. Three socks. The number 10 is a decoy.

> Show that among any 5 integers, two have a difference divisible by 4.

Holes: remainders on division by 4 (there are 4). Two of the five numbers have the same remainder, so their difference is divisible by 4.

The trick is always the same: **find the right holes.** What are there only a few of?

## Counting with a bijection

If you can pair two sets perfectly, they have the same size, even if you can't count either. Subsets of n elements ↔ strings of n bits: 2ⁿ. Matches in a knockout tournament ↔ eliminated players: each match eliminates exactly one, so 100 players need 99 matches. No tree, no sum of halves.

## Summary

- A function gives one result per input; pure functions have no hidden inputs.
- Invertible means bijective; lost information can't be restored.
- More pigeons than holes: some hole has two. Look for the holes.

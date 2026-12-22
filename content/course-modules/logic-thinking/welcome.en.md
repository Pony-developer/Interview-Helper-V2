## Why a logic course for programmers

Languages and frameworks change every few years. What doesn't change is the work underneath: you read a vague request, turn it into exact conditions, build something that satisfies them, and find out why it doesn't. Every one of those steps is reasoning, and reasoning is a skill you can train.

Look at one line from a real kind of bug:

```js
if (!user.isActive || !user.isBanned) showProfile(user);
```

The author wanted "show the profile unless the user is inactive or banned". Nobody needs a debugger here. You need to notice that **not (inactive or banned)** and **not active, or not banned** are different claims. The profiles of inactive users are shown, banned or not. After module 3 you'll see it in a second.

## What you'll be able to do

| After | You can |
|---|---|
| Modules 1–3 | read any condition exactly, simplify it, and prove that a refactoring didn't change it |
| Modules 4–5 | tell a valid argument from a convincing one, and say "every", "some" and "at most one" precisely |
| Modules 6–8 | use sets, functions, induction and invariants to reason about data and loops |
| Modules 9–11 | turn requirements into decision tables and state machines, and attack a new problem with a plan |
| Modules 12–14 | solve deductive puzzles, debug like a scientist, and think in probabilities |
| Modules 15–17 | spot fallacies and biases, argue well at work, and handle logic questions in an interview |

## How the course works

Each module has short **lectures**, **practices** and a **quiz**. Most practices aren't coding tasks. They are playgrounds where you do the reasoning itself:

- fill in truth tables, write conditions and simplify them;
- build proofs line by line, with every step checked;
- change a small world until a statement about it becomes true;
- shade Venn diagrams, solve logic grids, find the first bad commit;
- discover a hidden rule by testing your own guesses.

A few practices ask for JavaScript. You only need the basics: functions, arrays and conditions. The ideas are the same in any language.

There is also a separate **logic playground** (the link is in the site's footer), where you can check any formula of your own. Use it when a condition at work looks suspicious.

## The notation

You can type formulas the way you write code, or use the traditional symbols. Both mean the same.

| Meaning | Type | Symbol |
|---|---|---|
| not | `!p` | ¬p |
| and | `p && q` | p ∧ q |
| or (at least one) | `p \|\| q` | p ∨ q |
| exactly one of the two | `p ^ q` | p ⊕ q |
| if … then | `p -> q` | p → q |
| exactly when | `p <-> q` | p ↔ q |

## How to get the most out of it

1. **Predict first.** Before you check an answer, say what you expect and why. A wrong prediction teaches more than a right click.
2. **Try to break things.** When a rule looks true, spend thirty seconds looking for the case that kills it. This habit is the most valuable thing in the course.
3. **Write it down.** Working memory holds only a few items. A small table on paper beats a clever head.
4. **Go slowly where it feels obvious.** Most logic mistakes live in sentences that seem too simple to check.

## A warm-up

You see four cards. Each has a letter on one side and a number on the other:

**A   K   4   7**

The claim is: *if a card has a vowel on one side, it has an even number on the other.* Which cards must you turn over to find out whether the claim is true?

Decide before you read on.

Most people choose A and 4. The answer is **A and 7**. A could hide an odd number, and 7 could hide a vowel; either would break the claim. The 4 can't break anything: whatever is on its back, the rule never said that even numbers need vowels.

If you got it wrong, you're in good company: in the original experiments fewer than one person in ten was right. If a tester asked you "which of these four inputs could break the rule?", you would have found it easier. That is what the course is about: learning to see the logical shape of a question, whatever it's dressed in.

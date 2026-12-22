## Who promises what

A function is an agreement. The caller promises to satisfy certain conditions; the function promises a result:

- **precondition**: what must be true before the call;
- **postcondition**: what will be true after it.

> *If the precondition holds at the call, then the postcondition holds at the return.*

That's an implication, with all its consequences. If the precondition doesn't hold, the function has promised **nothing**. It may crash, or return garbage.

```js
/**
 * Position of x in a, or -1.
 * Precondition:  a is sorted in ascending order
 * Postcondition: the result r is -1 and x isn't in a, or a[r] === x
 */
function binarySearch(a, x) { … }
```

Call it with an unsorted array and it may return −1 although x is there. That isn't a bug in the function. It's a broken contract by the caller.

## Whose fault is it?

| Broken | Bug in |
|---|---|
| precondition | the caller |
| postcondition | the function |

Without a contract every failure ends in a debate. With one, a check at the border settles it.

What to do when a precondition is broken?

- **Fail loudly and early**: throw at the entrance, with the value in the message. An error next to its cause is worth ten errors later.
- **Don't guess.** Returning 0 or an empty list for nonsense input turns one clear bug into a silent one somewhere else.
- At the **outer border** (user input, network, files) checks aren't preconditions at all but normal work: bad input is expected and needs a proper answer.

## A complete postcondition

"Returns the sorted list" sounds sufficient. Which of these satisfy it?

```js
const sort1 = (a) => [];               // it is sorted!
const sort2 = (a) => a.map(() => 0);   // sorted as well
```

You need two parts: *the result is in ascending order* **and** *it contains the same elements with the same frequency as the input*. A good exercise for each specification: look for the stupidest function that satisfies it. If the stupid function passes, something's missing.

Say also what **doesn't** change. "Doesn't modify `a`" is part of the promise, and callers will rely on it whether you've written it down or not.

## Strong and weak

From module 2: a stronger condition excludes more.

- A **weak precondition** asks little of callers. "a is any array" is weaker than "a is sorted".
- A **strong postcondition** promises a lot. "Returns the *first* position of x" is stronger than "returns a position of x".

When can one function replace another without breaking any caller?

> It may **demand less** and **promise more**; never the reverse.

This is the **Liskov substitution principle** in one line. A subclass that throws where the parent didn't demands more. An API version that starts returning `null` promises less. Both break callers even if each line of their own code is right.

| Change to an API | Safe for existing callers? |
|---|---|
| a required parameter becomes optional | yes: demands less |
| a new required parameter | no: demands more |
| the result gets an additional field | usually yes: promises more |
| a field may now be `null` | no: promises less |

## Working backwards

Given the goal after a statement, what must hold before it? For an assignment, substitute:

> want `x > 10` after `x = y + 3` → need `y + 3 > 10`, that is `y > 7` before it

For a sequence, go line by line from the bottom to the top. For an `if`, both branches must lead to the goal, each under its own condition. The result is called the **weakest precondition**: the least you have to demand. This is how program verifiers work, and how you can derive the right boundary instead of trying `<` and `<=` until the tests pass.

> goal: `a[i + 1]` exists after `i++`. That is 0 ≤ i + 1 < n after it, so i + 2 < n before it: `i < n - 2`.

## Assertions

Write the facts that you rely on into the code:

```js
console.assert(lo <= hi, "range inverted", { lo, hi });
```

An assertion is an executable comment. It states what you *believe*. When it fails, it's your belief that's wrong, and it's good to learn that right there. Don't use assertions to check user input: they may be switched off, and wrong input isn't a programmer's mistake.

## Summary

- A contract is an implication: precondition → postcondition.
- Test a specification with the stupidest function that satisfies it.
- A safe replacement demands less and promises more.
- Derive conditions backwards from the goal.

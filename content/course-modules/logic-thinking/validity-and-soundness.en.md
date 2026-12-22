## What an argument is

In everyday speech an argument is a quarrel. In logic, it's a list of statements: some **premises** and a **conclusion** that's supposed to follow from them.

> P1. If the config is broken, the service doesn't start.
> P2. The service has started.
> ∴ The config isn't broken.

The sign ∴ reads "therefore".

## Valid

An argument is **valid** if there is no possible situation in which all premises are true and the conclusion is false. Validity is about the *form*. It doesn't ask whether the premises are true, only whether they'd force the conclusion if they were.

The argument above has the form

> p → q, ¬q ∴ ¬p

and any argument of this form is valid, whatever p and q mean.

Compare:

> P1. If the config is broken, the service doesn't start.
> P2. The service hasn't started.
> ∴ The config is broken.

Form: p → q, q ∴ p. **Invalid.** The service may have failed because its port was taken. In that situation both premises are true and the conclusion is false: a **counterexample**.

## Sound

An argument is **sound** if it's valid *and* its premises are true. Only a sound argument guarantees that its conclusion is true.

| | true premises | a false premise |
|---|---|---|
| **valid** | sound: the conclusion is true | the conclusion may be true or false |
| **invalid** | the conclusion may be true or false | the conclusion may be true or false |

One cell of four gives a guarantee. This has practical consequences:

- **A true conclusion doesn't make an argument good.** "All cats are mammals. All dogs are mammals. So Paris is in France."
- **A bad argument doesn't make its conclusion false.** If a colleague gives a weak reason for using a queue, the queue may still be the right idea. Rejecting it for that reason is itself a mistake, called the *fallacy fallacy*.

So there are exactly two ways to criticise an argument:

1. *"That doesn't follow"*: attack the form. Give a situation where the premises hold and the conclusion doesn't.
2. *"That isn't true"*: attack a premise. Show that it's false.

Say which of the two you're doing, and discussions become much shorter.

## Testing validity

**With a truth table.** Look at the rows where all premises are true. If the conclusion is true in each, the argument is valid.

| p | q | p → q | q | conclusion p | |
|---|---|---|---|---|---|
| T | T | T | T | T | |
| T | F | F | F | T | a premise is false: ignore |
| F | T | T | T | **F** | **a counterexample** |
| F | F | T | F | F | a premise is false: ignore |

**With one formula.** The argument P1, P2 ∴ C is valid exactly when (P1 ∧ P2) → C is a tautology.

**By looking for a counterexample.** Usually the fastest. Assume that the conclusion is false and all premises are true, and see what values that forces. Either you reach a contradiction (then the argument is valid) or you get the counterexample.

Try it with: *p ∨ q, p → r, q → r ∴ r.* Assume r is false. Then p → r forces p false, q → r forces q false. But then p ∨ q is false. Contradiction, so the argument is valid.

## By analogy

To show someone that a form is invalid, keep the form and change the content until it's absurd:

> "Senior developers write tests. You write tests. So you're a senior developer."
> "Fish live in water. Frogs live in water. So frogs are fish."

Same form, obvious nonsense. This works well in conversation, because nobody has to learn the word "antecedent".

## Hidden premises

Real arguments leave things out:

> "We must rewrite it: it's in PHP."

Missing: *everything written in PHP must be rewritten.* Once it's said aloud, everybody sees that it needs support. Making the hidden premise explicit is often all you have to do. Do it fairly, though: add the weakest premise that makes the argument valid, not the silliest.

## Deduction isn't everything

Valid arguments never tell you more than the premises contained. Much of our knowledge comes from **induction** (every swan so far was white) and **abduction** (the best explanation for the wet street is rain). They can't guarantee the conclusion, but they make it more or less probable. Debugging lives there, and module 13 treats it seriously. The mistake isn't to use such reasoning. It's to present its results as if they were proved.

## Summary

- Valid: true premises would force the conclusion. Sound: valid, with true premises.
- A counterexample is a situation with true premises and a false conclusion; one is enough.
- Criticise the form or a premise, and say which.
- Look for the premise nobody said.

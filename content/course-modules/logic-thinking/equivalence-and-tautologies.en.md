## Three kinds of formulas

Look at the final column of a truth table. There are three possibilities:

| Kind | The column | Example | In code |
|---|---|---|---|
| **tautology** | always T | p ∨ ¬p | a condition that's always true |
| **contradiction** | always F | p ∧ ¬p | dead code |
| **contingent** | T and F | p → q | a real condition |

A formula that is true in at least one row is called **satisfiable**. So a contradiction is exactly an unsatisfiable formula.

Accidental tautologies are a well-known bug:

```js
if (role !== "admin" || role !== "editor") deny();   // always true: everyone is denied
```

No value equals both "admin" and "editor", so at least one of the two inequalities always holds. The author meant `&&`. And the mirror image is an accidental contradiction:

```js
if (age < 18 && age > 65) discount();                // never true
```

Linters catch some of these. A person who asks "for which value is this false?" catches all of them.

## Logical equivalence

Two formulas are **equivalent** (≡) if they have the same value in every row. Then `A <-> B` is a tautology, and you can replace one with the other anywhere, in any larger formula, without changing its value.

That's what refactoring a condition *means*: moving to an equivalent formula that's easier to read.

To show that two formulas are equivalent, check all rows or derive one from the other with known laws (next module). To show they're **not**, a single row is enough. Such a row is called a **counterexample**, and it's worth much more than the statement "they look different":

> `a && (b || c)` and `(a && b) || c` aren't the same: for a = F, b = F, c = T the first is false and the second true.

Put that row in a test, and the misunderstanding can't come back.

## Implication between formulas

A **entails** B (A ⊨ B) when B is true in every row where A is true. Then A is the *stronger* claim: it excludes more.

- `p && q` is stronger than `p`
- `p` is stronger than `p || q`
- `x > 10` is stronger than `x > 5`
- a contradiction is stronger than everything, and a tautology is the weakest claim: it says nothing at all

"Stronger" and "weaker" will be useful when we get to contracts: a function that *demands* less and *promises* more is always a safe replacement.

A statement that can't be false carries no information. "The bug is either in our code or somewhere else" is a tautology, and it's why it doesn't help anyone. When an explanation fits every possible observation, ask what it rules out.

## Useful equivalences to remember

| Name | Equivalence |
|---|---|
| implication | p → q ≡ ¬p ∨ q |
| contrapositive | p → q ≡ ¬q → ¬p |
| negated implication | ¬(p → q) ≡ p ∧ ¬q |
| biconditional | p ↔ q ≡ (p → q) ∧ (q → p) |
| xor | p ⊕ q ≡ (p ∨ q) ∧ ¬(p ∧ q) |
| De Morgan | ¬(p ∧ q) ≡ ¬p ∨ ¬q |
| De Morgan | ¬(p ∨ q) ≡ ¬p ∧ ¬q |
| exportation | (p ∧ q) → r ≡ p → (q → r) |

Exportation explains why these two are the same:

```js
if (p && q) { r(); }

if (p) { if (q) { r(); } }
```

…and why they stop being the same as soon as an `else` appears. In the first version, `else` covers everything outside p ∧ q. In the second, an inner `else` covers only p ∧ ¬q. The formula reminds you which cases to look at.

## A small set is enough

Everything can be written with just ¬ and ∧, since p ∨ q ≡ ¬(¬p ∧ ¬q). It can even be written with a single connective, NAND: ¬p ≡ p NAND p. That's not a way to write readable code, but it's how a chip builds every circuit from one kind of gate.

## Summary

- Always true, never true, or it depends: ask it about every condition you write.
- Equivalent formulas can replace each other anywhere; one counterexample shows they can't.
- A stronger statement excludes more; one that excludes nothing says nothing.

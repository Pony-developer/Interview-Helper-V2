## One problem to solve them all

**SAT**: given a formula of propositional logic, are there values that make it true?

It was the first problem proved to be NP-complete (Cook, 1971): a huge number of other problems can be translated into it. In theory it's hopeless: 2ⁿ possibilities. In practice, modern **SAT solvers** handle formulas with millions of variables. That's why it pays to *translate* a problem rather than to write your own search.

## CNF: clauses

Solvers take formulas in conjunctive normal form: an "and" of **clauses**, each an "or" of variables or their negations.

(a ∨ ¬b) ∧ (b ∨ c) ∧ (¬a ∨ ¬c)

Each clause is a rule that must be satisfied. Useful patterns:

| Rule | Clauses |
|---|---|
| a → b | ¬a ∨ b |
| a → (b ∨ c) | ¬a ∨ b ∨ c |
| (a ∧ b) → c | ¬a ∨ ¬b ∨ c |
| not both | ¬a ∨ ¬b |
| at least one of a, b, c | a ∨ b ∨ c |
| at most one of a, b, c | (¬a ∨ ¬b), (¬a ∨ ¬c), (¬b ∨ ¬c) |
| a ↔ b | (¬a ∨ b), (a ∨ ¬b) |

"At most one of n" by pairs needs n(n − 1)/2 clauses.

## An example: a package manager

> `app` needs `ui`. `ui` 2 needs `core` 2; `ui` 1 needs `core` 1 or 2. `legacy` needs `core` 1. Only one version of each may be installed. We want `app` and `legacy`.

Variables: u1, u2, c1, c2.

- app: u1 ∨ u2
- one version each: ¬u1 ∨ ¬u2, ¬c1 ∨ ¬c2
- ui 2 needs core 2: ¬u2 ∨ c2
- ui 1 needs core 1 or 2: ¬u1 ∨ c1 ∨ c2
- legacy: c1

## Unit propagation

A clause with only one literal left dictates its value. Watch how it runs by itself:

- c1 is a unit clause → c1 = T
- ¬c1 ∨ ¬c2 → c2 = F
- ¬u2 ∨ c2 → u2 = F
- u1 ∨ u2 → u1 = T
- ¬u1 ∨ c1 ∨ c2 → satisfied by c1

Result: `ui` 1 and `core` 1. No search needed. The old **DPLL** algorithm (1962) is precisely this: propagate units; if nothing is left to propagate, choose a variable, try T, then F.

```js
function dpll(clauses) {
  if (clauses.length === 0) return {};                  // everything is satisfied
  if (clauses.some((c) => c.length === 0)) return null; // a clause nobody can satisfy
  const unit = clauses.find((c) => c.length === 1);
  const literal = unit ? unit[0] : clauses[0][0];
  for (const l of unit ? [literal] : [literal, -literal]) {
    const rest = clauses.filter((c) => !c.includes(l)).map((c) => c.filter((x) => x !== -l));
    const found = dpll(rest);
    if (found) return { ...found, [Math.abs(l)]: l > 0 };
  }
  return null;
}
```

Variables are numbers, −3 means "not 3". Fifteen lines, and it solves Sudokus.

Modern solvers add one decisive idea: on a contradiction they work out *which decisions* caused it, and write down a new clause that forbids this combination for ever. They learn from mistakes, so that they never make the same one twice.

## Proving with SAT

A solver looks for examples. How does one *prove* with it? By refutation:

> F is always true ⟺ ¬F is unsatisfiable.

- Are two conditions equivalent? Ask for values with `old ⊕ new`. If there are none, they're equivalent; otherwise you get the counterexample.
- Can this state ever be reached? Is there a gap in the firewall rules? Can two flags be active together?

It's the tool version of what you've done throughout this course: *look for a counterexample, and if there certainly isn't one, it's proved.* **SMT solvers** (such as Z3) extend it with numbers, arrays and strings, and check real programs with it.

## When is it worth it?

- The rules are many, tangled and change often: product configurators, timetables, permissions.
- You need a *guarantee* that there's no solution.
- Your own search with if and else is growing.

When not: if a simple formula or a loop does the job. And if you need the best rather than any solution, look at MaxSAT or integer programming.

## Summary

- SAT: is there an assignment that makes all clauses true?
- Unit propagation does most of the work; the rest is trial with learning.
- Translate implications with ¬a ∨ b, "at most one" by pairs.
- To prove F, show that ¬F has no solution.

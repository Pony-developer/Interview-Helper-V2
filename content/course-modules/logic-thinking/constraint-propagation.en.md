## Let the computer do the elimination

What you do in a logic grid can be written as an algorithm. A **constraint satisfaction problem** (CSP) has

- **variables**: the cells of a Sudoku, the exams of a timetable;
- a **domain** for each: the values that are still possible;
- **constraints**: "different", "before", "the sum is 15".

Sudoku: 81 variables, domains {1…9}, "all different" for each row, column and box. Brute force would mean trying 9⁵¹ fillings for a typical puzzle. With elimination, a computer needs milliseconds.

## Propagation

Each time a domain shrinks, look at the constraints that touch it; perhaps other domains shrink as well. Repeat until nothing changes.

```js
// "x < y" with domains as arrays
x = x.filter((a) => y.some((b) => a < b));
y = y.filter((b) => x.some((a) => a < b));
```

> x, y, z ∈ {1, 2, 3}, x < y, y < z

- x < y: x loses 3, y loses 1. x ∈ {1, 2}, y ∈ {2, 3}
- y < z: y loses 3, z loses 1 and 2. y = 2, z = 3
- x < y again: x = 1

Solved without a single attempt. It ends for certain: with each step the total size of the domains falls. (There's the variant from module 8.)

Notice the quantifiers: a value may stay if **there is** a partner for it in the other domain. A value without a partner can't be in any solution.

## Search, when propagation isn't enough

If several values remain, try one, propagate, and take it back if a domain becomes empty:

```js
function solve(domains) {
  const d = propagate(domains);
  if (d.some((v) => v.length === 0)) return null;             // contradiction
  if (d.every((v) => v.length === 1)) return d.map((v) => v[0]);
  const i = smallestOpen(d);
  for (const value of d[i]) {
    const found = solve(d.with(i, [value]));
    if (found) return found;
  }
  return null;
}
```

Notice that `solve` doesn't change `domains` but works with a copy. So "taking back" costs nothing: we just return.

## Three rules that decide everything

1. **Variable: the fewest possibilities first** ("fail first"). If a variable with two values is wrong, you find out quickly. With nine you waste a lot of time in hopeless branches.
2. **Value: the one that restricts the others least.** If you want *one* solution, take the most promising.
3. **Propagate early.** Each value eliminated at the top saves an entire subtree below.

The first rule is good advice for people too. Decide first what has the fewest options: the only free date of the client, the only person who knows the old system. The rest adjusts.

## Modelling

The art is to express a problem so that propagation has a grip.

> **Eight queens.** Variables: 64 squares, queen or not? 2⁶⁴ combinations. Better: one variable per *row*, with the column as its value. 8⁸ ≈ 17 million, and "one per row" is built in.

It's "make illegal states unrepresentable" again: what the model excludes needn't be checked.

**Symmetry** can be excluded too. If two workers are interchangeable, demand that worker 1 gets the smaller number. Half of the search disappears.

**Additional constraints** that follow from the others can speed things up, although logically they say nothing new. In a magic square the sum of a row is 15; that all numbers sum to 45 follows from it, but telling the solver helps it to notice contradictions earlier.

## Hard and soft

- **Hard** constraints must hold: nobody can be in two places.
- **Soft** ones cost something if they're broken: "Ann would rather not work on Friday".

People often present wishes as hard constraints, and then there's no solution. The most useful question in a planning meeting: *what would it cost to break this rule?* If there's no solution, look for the smallest set of rules that already contradict each other. That gives a precise question to the client in place of "it doesn't work".

## Where you meet it

Package managers (which versions fit together?), the CSS flex and grid layout, type inference, register allocation in compilers, seating plans, delivery routes. When a package manager reports a *version conflict*, it has found an empty domain.

## Summary

- Variables, domains, constraints. Eliminate until nothing changes, then try.
- The variable with the fewest possibilities first.
- A good model excludes as much as possible from the start.
- Separate hard rules from wishes.

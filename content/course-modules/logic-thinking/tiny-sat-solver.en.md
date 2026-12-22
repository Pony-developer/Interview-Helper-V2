Build a small SAT solver and let it prove something.

A formula is a list of clauses, a clause is a list of numbers: `3` stands for "variable 3 is true", `-3` for "variable 3 is false".

- `assign(clauses, literal)`: the clauses that remain when `literal` is true. Satisfied clauses disappear, and the opposite literal is removed from the others. (An empty clause means a contradiction; keep it.)
- `solve(clauses)`: a list of literals that makes all clauses true, sorted by variable number, or `null`. Take unit clauses first; otherwise take the first literal of the first clause, and try it before its opposite. Variables that don't matter needn't appear.
- `atMostOne(vars)`: clauses that forbid two of the variables being true together.

At the end the solver answers a question about packages and proves the pigeonhole principle for 3 pigeons and 2 holes.

## Expected output

```text
[[2,3],[-3],[]]
[1,2,-3]
null
[[-1,-2],[-1,-3],[-2,-3]]
[1,-2,3,-4]
null
3 pigeons don't fit into 2 holes
```

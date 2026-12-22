Do by hand what a solver does: remove values that have no partner, place queens with one variable per row, and write rules as clauses.

A clause is an "or" of variables and negated variables. `a -> b` becomes `!a || b`.

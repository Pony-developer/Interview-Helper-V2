Now with assumptions.

- **Assume** opens a block: any formula, no source lines.
- **Conditional proof** closes the last open block that began with A and ended with B, and gives `A -> B`.
- **Contradiction** closes a block that ended with `X && !X` (or `false`), and gives the opposite of the assumption.

After a block is closed, its lines can't be used.

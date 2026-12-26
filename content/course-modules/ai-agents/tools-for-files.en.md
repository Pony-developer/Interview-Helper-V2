Most working agents, from programmers to accountants, live among files. Make three tools with which it's hard for an agent to break something and easy to correct itself.

The files are in the dictionary `self.files` (path → text). All errors are `ToolError`s with the texts given here: the model reads them.

`read(path, start=1)` returns up to `PAGE` lines beginning with the number `start`, each as `12: text`. If there are lines left after them, add the line `(lines 1-5 of 12; next: read("plan.md", 6))`. The path is written with `json.dumps`. Errors:

- no such file: `no file plam.md; similar: plan.md`. The similar ones come from `difflib.get_close_matches(path, sorted paths)`; if there are none, `no file x; use search`;
- `start` is outside the file: `plan.md has 12 lines`.

`search(text)` looks in all the files, without regard to case, and returns lines `plan.md:3: the line` in the order of paths and numbers. No more than `FOUND` of them, and if there are more, the last line is `(shown 4 of 9; make the text longer)`. Nothing found: `nothing found for "tent"` (this isn't an error).

`edit(path, old, new)` replaces a fragment:

- the file hasn't been read by this agent: `read plan.md before editing it`;
- the file has changed since then: `plan.md has changed since you read it; read it again`. Remember the text at the time of reading;
- the fragment isn't there: `this text isn't in plan.md; copy it exactly, with spaces and without the line numbers`;
- it occurs several times: `this text occurs in lines 2, 9 of plan.md; add neighbouring words`. A line is where the fragment begins;
- otherwise replace it, count the file as read in its new form and return `plan.md: line 3 changed`.

## Expected output

```text
1: # Jazz evening
2: Date: 2027-05-07
3: Hall: Green
4: Guests: 80
5: Band: not booked
(lines 1-5 of 12; next: read("plan.md", 6))
11: Guests: 30
12: Band: not needed
error: no file plam.md; similar: plan.md
error: no file xyz; use search
error: plan.md has 12 lines
1: Band: 9000 UAH
2: Light: 4000 UAH
3: Band of children: 0 UAH
--- search
budget.md:1: Band: 9000 UAH
budget.md:3: Band of children: 0 UAH
notes/ideas.md:1: A band on the roof?
plan.md:5: Band: not booked
(shown 4 of 5; make the text longer)
plan.md:3: Hall: Green
plan.md:10: Hall: Attic
nothing found for "tent"
--- edit
error: read plan.md before editing it
plan.md: line 3 changed
error: this text occurs in lines 2, 9 of plan.md; add neighbouring words
error: this text isn't in plan.md; copy it exactly, with spaces and without the line numbers
plan.md: line 10 changed
error: no file plam.md; similar: plan.md
error: plan.md has changed since you read it; read it again
plan.md: line 11 changed
Hall: Blue | ['Guests: 40', 'Band: not needed', 'Tickets: 200 UAH']
```

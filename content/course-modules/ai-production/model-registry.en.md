Write a registry of models with labels, rollback, protection from substitution and an answer to the question "who was working on that day?".

`Version` stores `number`, `run`, `content` (the contents of the file, `bytes`), `sha` (SHA-256 of the contents, the full `hexdigest`) and `checks` (a dictionary: the name of a check → `True`/`False`).

The methods of `Registry(required)`, where `required` are the names of the required checks:

- `register(name, content, run)` creates the next version of the model and returns its number, beginning from 1. If the last version has the same contents, don't create a new one but return its number;
- `check(name, number, title, ok)` writes down the result of a check;
- `promote(name, number, day, who)` makes the version `champion`. If some of the required checks are missing or haven't been passed, raise `NotReady` with the text `eta/2: load, bias` (in the order of `required`). If it's already the champion, do nothing;
- `rollback(name, day, who)` returns the label to the version that was the champion **before the current one**, and returns its number. A repeated rollback goes further back in time and not to and fro. If there's nowhere to go, `NotReady` with the text `eta: nothing to return to`. The checks aren't required here: this version has already worked;
- `load(ref)` returns the contents by `eta@champion` or `eta/2`. Before returning compare the SHA; if it doesn't match, raise `Tampered` with the text `eta/2`. If there's no such version or label, `KeyError` with the `ref`;
- `on(name, day)` returns the number of the version that was the champion at the end of that day, or `None`;
- `journal(name)` returns lines `day 3: olha promoted 2` and `day 5: taras rolled back to 1`.

Think about what the history of rollbacks should look like: after champions 1 → 2 → 3 and two rollbacks 1 must be left. And if version 4 is released afterwards, then a rollback from it leads to 1.

## Expected output

```text
numbers: [1, 2, 2, 3] 1
NotReady: eta/1: quality, load, bias
NotReady: eta/2: bias | KeyError: eta@champion
--- releases
b'boosting' b'trees 6' KeyError: eta/7 KeyError: tea/1
back: 2 1 NotReady: eta: nothing to return to
by days: {0: None, 1: 1, 2: 1, 3: 2, 5: 2, 6: 3, 7: 1, 9: 1}
a new one: b'a new feature' | back: 1 b'trees 6'
day 1: olha promoted 1
day 3: olha promoted 2
day 6: olha promoted 3
day 7: taras rolled back to 2
day 7: taras rolled back to 1
day 10: olha promoted 4
day 11: olha rolled back to 1
--- a substitution
Tampered: eta/1 | b'trees 8' | another model: None []
```

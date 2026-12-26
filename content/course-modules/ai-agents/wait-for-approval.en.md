The agent wants to pay, and the head will answer only tomorrow. Make approvals that live in a database, age, and can't be used for anything else or twice.

`Approvals(store)` works on a dictionary `store`, which is saved as JSON between launches. Its records are under the keys `a1`, `a2`, …

`propose(tool, args, by, day)` creates a record with the status `waiting` and returns its key. `by` is the person for whom the agent works. If **exactly the same** action (tool and arguments) is already waiting for this person and hasn't expired, return its key and don't create a second card.

`card(key)` returns the text for the person who approves, made **from the arguments**: the first line is `pay?`, then a line for each argument by name `  amount: 9000`. Two warnings, if they fit: `  ! more than 5000: only the head can approve` (for `amount` above `LIMIT`) and `  ! outside the company: band@example.com` (for `to` that doesn't end with `HOME`).

`decide(key, person, verdict, day, args=None)`: the verdict is `approve` or `deny`. It returns a text. Check in order:

1. no such key: `no such request`;
2. the status isn't `waiting`: `already approved` (or `denied`, `done`, `expired`);
3. more than `DAYS` days have passed: the status becomes `expired`, return `expired`;
4. the person is the same as `by`: `you can't approve your own request`. One may deny one's own;
5. approving more than `LIMIT` (by the **new** arguments, if they're given) and the person isn't in `HEADS`: `only the head can approve this`;
6. write down the status `approved` or `denied` and the person in `who`. If `args` are given on approval, replace the arguments of the record and set `changed` to `True`. Return the status.

`execute(key, tool, args, day, run)`:

- `done`: return the saved result, don't call `run` again;
- not `approved`: `not approved: waiting` (or another status; an unknown key is `not approved: no such request`);
- expired by the day of `propose`: the status becomes `expired`, `not approved: expired`;
- the tool or the arguments don't coincide with those in the record: `not approved: this isn't what was approved`, and nothing changes;
- otherwise `run(**args)`, save the result as text, the status is `done`, return the result.

## Expected output

```text
a1 a2 | the same again: a1 | for another person: a3
pay?
  amount: 9000
  to: band@example.com
  ! more than 5000: only the head can approve
  ! outside the company: band@example.com
pay?
  amount: 900
  to: light@agency.ua
--- decisions
too early: not approved: waiting
you can't approve your own request | only the head can approve this | approved | already approved | no such request
another sum: not approved: this isn't what was approved
another tool: not approved: this isn't what was approved
right: paid 9000 to band@example.com
twice: paid 9000 to band@example.com | paid: [(9000, 'band@example.com')] | done
--- a correction
only the head can approve this | approved
not approved: this isn't what was approved | paid 800 to light@agency.ua
{'args': {'amount': 800, 'to': 'light@agency.ua'}, 'changed': True, 'status': 'done', 'who': 'taras'}
--- time and refusal
expired expired | True
approved | not approved: expired | expired
denied | not approved: denied | not approved: no such request
paid in all: [(9000, 'band@example.com'), (800, 'light@agency.ua')]
```

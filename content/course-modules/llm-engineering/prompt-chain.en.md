Write a runner for a chain of prompts. Each step has a name, a function that builds the prompt from the state, a function that reads the reply, a check and a condition.

`run(steps, state, model, attempts=2)` goes through the steps in order:

- if `step.when(state)` is false, the value of the step is `None`, the model isn't asked, and the trace gets `(name, 0, "skipped")`;
- otherwise ask `model(prompt)`, read the reply with `step.parse` and check it with `step.check(value, state)`. A `ValueError` while reading is the problem `can't read the answer: …` with the text of the error;
- after each attempt the trace gets `(name, number of the attempt, "ok" or the problem)`;
- if there's a problem, try again with `with_problem(prompt, reply, problem)`. Always build it from the **first** prompt of the step, so that old mistakes don't pile up;
- after the last attempt raise `StepError("facts: the letter has no order 8")`, and don't go on to the next steps;
- the value is saved in the state under the name of the step, and the next steps see it. Don't change the dictionary you were given.

Return the state and the trace. In a real app this trace is the first thing you'd look at when a customer complains.

## Expected output

```text
{'order': 1042, 'angry': True} | We're sorry about order 1042. | We're sorry. Order 1042 comes on Monday.
[('facts', 1, 'ok'), ('apology', 1, 'ok'), ('reply', 1, 'ok')]
the first state is untouched: ['letter']
('facts', 1, "can't read the answer: Expecting value: line 1 column 1 (char 0)")
('facts', 2, 'the letter has no order 1024')
('facts', 3, 'ok')
('apology', 0, 'skipped')
('reply', 1, '20 words, at most 12 are allowed')
('reply', 2, 'ok')
skipped: None | reply: Order 1042 comes on Monday.
Facts from the letter as JSON: Order 1042 is late AGAIN!

<previous_answer>
{"order": 1024}
</previous_answer>
<problem>
the letter has no order 1024
</problem>
Fix the problem and answer again.
StepError: facts: the letter has no order 8 | replies left: 1
```

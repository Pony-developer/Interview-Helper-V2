The answers have already been divided into statements. Grade them and check whether the judge can be trusted.

`judge(statement, text)` answers whether the text confirms the statement.

**`outcome(case, judge)`** returns the first that fits:

1. there are no `facts` (the documents have no answer): `honest refusal` if there are no statements, otherwise `invention`;
2. there are facts but no statements: `needless refusal`;
3. at least one statement isn't confirmed by the `context`: `not from the context`;
4. at least one fact isn't confirmed by the answer (join the statements with `". "`): `incomplete`;
5. otherwise `right`.

**`summary(cases, judge)`**, shares rounded to 2 digits, `None` if there's nothing to divide by:

- `good`: the share of outcomes from `GOOD`;
- `faithfulness`: the share of confirmed statements among all the statements;
- `completeness`: the share of facts confirmed by the answers among all the facts;
- `outcomes`: how many of each kind, in alphabetical order.

**`check_judge(people, model)`** compares the grades of the same answers, `True` meaning "good":

- `agreement`: the share of equal grades;
- `caught`: of the answers that people consider bad, the share that the model also rejected;
- `true alarms`: of the answers rejected by the model, the share that people consider bad.

Look at the last lines: a judge that likes everything agrees with people in 60% of cases and hasn't caught a single bad answer.

## Expected output

```text
How long is the return?      right
When will the money come?    incomplete
Can I return it in a month?  not from the context
What if it's engraved?       needless refusal
Who's the director?          honest refusal
Do you ship to Poland?       invention
What about the warranty?     not from the context
{'good': 0.29, 'faithfulness': 0.5, 'completeness': 0.67, 'outcomes': {'honest refusal': 1, 'incomplete': 1, 'invention': 1, 'needless refusal': 1, 'not from the context': 2, 'right': 1}}
{'good': 1.0, 'faithfulness': None, 'completeness': None, 'outcomes': {'honest refusal': 1}}
{'agreement': 0.7, 'caught': 0.5, 'true alarms': 0.67}
a judge that likes everything: {'agreement': 0.6, 'caught': 0.0, 'true alarms': None}
no mistakes at all: {'agreement': 1.0, 'caught': None, 'true alarms': None}
```

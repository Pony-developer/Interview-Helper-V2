Extract facts from a letter so that each one is confirmed by the text, and what isn't confirmed goes to a person.

The model answers with JSON: `{"order": {"value": "1042", "quote": "order #1042"}, ...}`.

`find_problems(found, source, fields)` checks every field from `fields` (its name and the function that looks for the value in the quote) and returns the first problem of each:

- `the field is missing`: there's no such field, or it isn't an object with the key `value`;
- `value` is `None`: this is an honest "not in the document", so there's no problem;
- `there's no quote`;
- `the document has no such text: …`, with the quote. Compare the texts after `normal`;
- `the quote doesn't contain …`, with the value.

`extract(source, fields, model, attempts)`:

1. at first every field has the problem `needed`;
2. ask `model(prompt(source, problems))`. If the answer isn't JSON, the attempt is spent and the problems stay as they were;
3. save the confirmed values and ask further **only about the fields with problems**. Don't change confirmed fields, even if the model sends them again;
4. stop when there are no problems or attempts left. Fields with problems get the value `None` and go into `review`.

In the checks the third answer of the model tries to replace a confirmed order number: you shouldn't let it.

## Expected output

```text
{'phone': 'the field is missing'}
{'order': "the quote doesn't contain 1024", 'total': 'the document has no such text: I paid 1250.50', 'product': 'the field is missing', 'customer': "there's no quote"}
Result(values={'order': '1042', 'total': 1250.5, 'product': 'Aurora', 'customer': 'Olha Koval', 'phone': None}, review=[], asked=3)
the second request:
- customer: the document has no such text: Olga Koval
- phone: the document has no such text: call me
the third:
- customer: the document has no such text: Olga Koval
- phone: the document has no such text: call me
Result(values={'order': '1042', 'total': None}, review=['total'], asked=2)
```

Pydantic makes a JSON Schema, but a provider accepts only a part of the standard. Write a converter.

`strict(schema)` returns a **new** schema:

- every object gets `additionalProperties: false`, and all its properties go into `required`;
- a property that was optional may now be `null`: `{"anyOf": [the schema, {"type": "null"}]}`, unless it already allows `null`;
- the keys from `LIMITS` disappear, and the model reads about them in the description: `How many pieces (minimum: 1)`. The order is as in `LIMITS`, the separator is `; `. Without a description only the brackets remain: `(minimum: 1; maximum: 5)`;
- `default` and `title` disappear. Careful: inside `properties` the keys are names of fields, and a field may be called `title`;
- the same for nested schemas: `$defs`, `items`, `anyOf`;
- an object without `properties` is a dictionary with arbitrary keys: raise `ValueError("free keys aren't supported: list them or use a list of pairs")`.

`parse(model, text)` does the way back. For an optional field, `null` in the answer means "not given", so remove such a key and let Pydantic take the default value. If the field was required, `null` stays: either it's allowed there, or it's an error. This works inside lists and nested objects as well; `$ref` looks like `#/$defs/Item`.

The limits are checked by Pydantic after the answer: an urgency of 9 doesn't get through.

## Expected output

```text
problems before: 9 | after: []
the first schema is untouched: True
a field called title is still there: ['title', 'category', 'urgency', 'items', 'order', 'phone', 'language']
title: {"description": "In the customer's words (maxLength: 60)", "type": "string"}
urgency: {"description": "(minimum: 1; maximum: 5)", "type": "integer"}
order: {"anyOf": [{"type": "string"}, {"type": "null"}]}
language: {"anyOf": [{"type": "string"}, {"type": "null"}]}
count: {"anyOf": [{"description": "How many pieces (minimum: 1)", "type": "integer"}, {"type": "null"}]}
ValueError: free keys aren't supported: list them or use a list of pairs
title='The lamp is broken' category='refund' urgency=4 items=[Item(name='lamp', count=1)] order=None phone=None language='uk'
ValidationError: ('urgency',) Input should be less than or equal to 5
ValidationError: ('title',) Input should be a valid string
```

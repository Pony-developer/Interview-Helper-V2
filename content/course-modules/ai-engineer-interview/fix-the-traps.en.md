"What's wrong here?" is a favourite question at a Python interview. Below there are eight functions, each with one classic trap. The code looks right, and yet the checks show otherwise. Find the reason in each, say it aloud, and correct it, changing as little as possible.

How each one should behave:

- `add_message(text, history=None)`: adds a message to the given history (the same list) or to a **new** one, and returns it.
- `make_handlers(names)`: a list of functions without arguments; each returns its own name.
- `summary(numbers)`: a pair: the average and the greatest number. `numbers` may be a generator. Empty: `(None, None)`.
- `without_empty(lines)`: a new list without empty lines; the given list doesn't change.
- `with_model(settings, name)`: new settings with another name of the model; the given ones don't change.
- `adds_up(parts, whole)`: whether the parts give the whole, forgiving the error of floating-point numbers.
- `to_limit(text, default)`: a whole number from a text, or `default` if there's no number in it. Zero is a number too, and an unexpected error must not be hidden.
- `fetch_all(fetch, names)`: calls `await fetch(name)` for all the names **at the same time**, and returns the results in the order of the names.

## Expected output

```text
messages: ['Hello'] ['Bye'] True ['Hi', '!']
handlers: ['search', 'refund', 'call']
summary: (3.0, 5) (3.0, 5) (None, None)
lines: ['a', 'b'] 6
settings: {'model': {'name': 'big', 'limits': [1, 2]}, 'retries': 3} small
adds up: True False True
limits: 12 0 5 5 TypeError
fetched: ['A', 'B', 'C'] | at once: 3
```

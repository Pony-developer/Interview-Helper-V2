The round where an assistant is allowed. It has already written a report on the use of a model by the colleagues. The code is tidy, with descriptions, and there's **one mistake in each function**. Find them by reading, correct them, and only then look at the checks.

An event is a named tuple `Event(user, time, model, tokens)`, where `time` is in minutes.

What the functions should do:

- `sessions(events, gap)`: a dictionary: a user → a list of sessions; a session is a list of the times in order. A new one begins if **more** than `gap` minutes have passed since the user's previous event. The events may come in any order.
- `percentile(values, p)`: the element with the number `ceil(p * n) - 1` of the sorted values; the given list doesn't change.
- `top_users(events, k)`: a list of pairs `(user, tokens)`: the greatest sums of tokens, and if equal, by the alphabet.
- `cost(events, prices)`: the sum of `tokens * price / 1000`. An unknown model is an error `ValueError` with its name, and not a zero.
- `by_hour(events)`: a dictionary: an hour (from 0 to 23) → the number of events, **all** 24 hours in order. The time is counted from midnight and may be longer than a day.
- `growth(before, after)`: by how many per cent the number has changed, rounded to whole ones; if before there was 0, it's `None`.

## Expected output

```text
ivan: [[700], [1439]]
olha: [[10, 40, 65, 95]]
taras: [[1500], [1531]]
percentile: 3 5 7 95 | the list: [5, 1, 4, 2, 3]
top: [('olha', 1900), ('taras', 1900)] [('ada', 1900), ('olha', 1900), ('taras', 1900), ('ivan', 1000)]
cost: 7.35
ValueError: unknown model: huge
hours: 24 {0: 2, 1: 4, 11: 1, 23: 1} True
growth: 50 -75 None 33
```

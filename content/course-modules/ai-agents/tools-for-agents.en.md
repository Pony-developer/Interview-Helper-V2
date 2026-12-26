You already know the basics of a good tool: a clear description, checked arguments, rights from the session. An agent adds something of its own. It makes dozens of calls in a row, there's nobody nearby to correct it, and each result stays in its history until the end.

## A tool isn't a wrapper of an API

Your API was designed for a program that knows exactly what it wants. `list_contacts()` with 5,000 records is a normal answer for code: it'll go through them with a loop. An agent has to **read** them, at your expense, and will probably miss the right one.

| For a program | For an agent |
|---|---|
| `list_contacts()` | `search_contacts(name)` |
| `get_event`, `get_guests`, `get_payments` | `event_summary(event)`: everything that's usually needed together |
| `list_logs()` | `search_logs(text, around=3)`: the found lines and their neighbours |

A good question to check yourself: how would a colleague do this task, if they had only a phone and you on the other end of the line? Make tools from the phrases they'd say.

## The result: short, but with a way to get more

- **A limit by default.** 20 lines, not everything. And a line at the end about how to continue: `lines 1-20 of 340; the next ones: read(path, start=21)`.
- **Names instead of codes.** With `"room": "Green hall"` the model makes fewer mistakes than with `"room_id": "7f3a…"`. If an identifier is needed for the next call, give both.
- **Two levels of detail.** The parameter `detail: "short" | "full"` lets the model choose itself: short for looking through, full for the one that's needed.

```python
import json

guests = [{"id": f"9b1deb4d-3b7d-{i:04}", "name": f"Guest {i}", "email": f"guest{i}@example.com", "status_code": 2,
           "created_at": "2026-12-01T10:00:00Z", "updated_at": "2026-12-03T12:30:00Z"} for i in range(1, 121)]

full = json.dumps(guests)
short = "\n".join(f"{g['name']}: confirmed" for g in guests[:20]) + "\nshown 20 of 120; the next page: guests(event, page=2)"
print(f"everything: {len(full):,} characters | a page: {len(short):,}")
print(short.splitlines()[-1])
```

```text
everything: 21,144 characters | a page: 444
shown 20 of 120; the next page: guests(event, page=2)
```

## An error is a hint

An agent reads the text of an error and tries again. So the text decides whether the next step will be a correct one.

| Bad | Good |
|---|---|
| `KeyError: 'dat'` | `there's no field dat; there are: date, place, guests` |
| `invalid input` | `date must look like 2027-05-07, but got "7 May"` |
| `not found` | `there's no event "Jazz"; similar: "Jazz evening", "Jazz for children"` |
| `permission denied` | `you can't delete events; ask the user to do it themselves` |

A good error consists of three parts: what's wrong, what was expected, what to do next. This is the cheapest way to improve an agent: look through the log for errors after which it got lost, and rewrite their texts.

## Actions that are hard to spoil

- **Exact edits.** "Replace this fragment with that one" is better than "write the whole file anew": when rewriting, a model may lose half of the text. And if the fragment is found twice, refuse and ask for a longer one.
- **A check that nothing has changed.** Refuse to edit a file that the agent hasn't read or that somebody has changed since.
- **A preview.** `dry_run=True` shows what will be done without doing it. Both the agent and the person who confirms will need it.
- **A way back.** Move to the trash instead of deleting; create a new version instead of overwriting.
- **Full paths and names.** With "this folder" and "the last event" an agent gets confused after a few steps. Let it name everything in full each time.

## A tool is tested with an agent

Give the agent ten real tasks and read its whole path, not only the answers:

- it called two tools one after another every time → join them;
- it called a tool with a wrong argument → the name or the description of the parameter is unclear;
- it read 30 pages → a search is missing;
- it never used the tool → it's superfluous, or its description doesn't say when it's needed.

It's useful to give these records to a model as well and ask it what's unclear in the descriptions: it's their main reader. But accept a correction only if the tasks then go better, not because the text looks nicer.

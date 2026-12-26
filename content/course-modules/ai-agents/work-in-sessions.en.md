A task is too big for one run. Write an organizer that divides it into short sessions, each with a clean context, and passes the knowledge between them through notes.

`state` is a dictionary that lies in a file between sessions: `{"goal": …, "parts": [{"name", "done", "failures"}], "log": [...]}`.

`begin(goal, names)` creates it: nothing is done, there are no failures, the log is empty.

`choose(state)` returns the first part that isn't done and has fewer than `MAX_FAILURES` failures, or `None`.

`brief(state, part)` returns the prompt of a session, the lines joined by `\n`:

```text
Goal: a jazz evening on 7 May
Done: 1 of 3
Do only this part: music
Lately:
- hall: done. The Green hall is booked
- music: failed. The band asks for 9000
```

After `Lately:` go the last `LOG` lines of the log. If the log is empty, there's no such section.

`run(state, session, check, save, limit)` conducts no more than `limit` sessions:

- choose a part; if there's none, stop;
- `session(prompt)` returns the text of a note. It may raise an exception: then the note is `crashed: ` and the text of the exception;
- **don't believe** the note: the part is done only if there was no crash and `check(name)` returns `True`. Otherwise add 1 to its failures;
- add to the log `hall: done. <note>` or `music: failed. <note>`. Keep only the first line of a note: the agent sometimes writes an essay;
- after **every** session call `save(state)`.

At the end return a report: `{"done": [...], "for a person": [...], "left": [...]}`. In the second list are the parts that failed `MAX_FAILURES` times, in the third the rest that aren't done.

## Expected output

```text
{'goal': 'a jazz evening on 7 May', 'parts': [{'name': 'hall', 'done': False, 'failures': 0}, {'name': 'music', 'done': False, 'failures': 0}, {'name': 'food', 'done': False, 'failures': 0}, {'name': 'tickets', 'done': False, 'failures': 0}], 'log': []}
{'done': ['hall', 'music'], 'for a person': [], 'left': ['food', 'tickets']}
--- a restart: only the file is left
{'done': ['hall', 'music', 'tickets'], 'for a person': ['food'], 'left': []}
sessions: 7 | saved: 7
hall: done. The Green hall is booked
music: failed. Everything is ready!
music: done. The band agreed to 8000
food: failed. Nobody answers
food: failed. Done, I think
tickets: failed. crashed: no connection
tickets: done. 200 UAH each
--- the prompt of session 1
Goal: a jazz evening on 7 May
Done: 0 of 4
Do only this part: hall
--- the prompt of session 3
Goal: a jazz evening on 7 May
Done: 1 of 4
Do only this part: music
Lately:
- hall: done. The Green hall is booked
- music: failed. Everything is ready!
--- the end: None | the last prompt has 3 lines of the log
```

A generator writes, a critic judges, and your code decides when to stop. Without good stopping conditions this pair will polish a text forever.

`improve(task, write, rules, judge, good, rounds)`:

- `write(task, draft, feedback)` returns a new draft. The first time `draft` and `feedback` are empty strings;
- `rules(draft)` is a free check in code. It returns a list of problems. If it isn't empty, the draft gets the score 0, the feedback is the problems joined by `; `, and the **critic isn't called**: there's no sense in paying for a judgement of a text that's unfit anyway;
- `judge(draft)` returns `(score from 0 to 10, feedback)`.

After each draft, check the reasons to stop in this order:

1. exactly the same draft has already been: `going in circles`. This is checked **before** the judgement, so the repetition gets neither a score nor a place in the history;
2. the score is at least `good`: `good enough`;
3. two drafts in a row haven't beaten the best score: `no progress`. Drafts that failed the rules count too;
4. `rounds` drafts have been written: `out of rounds`.

Return `Outcome(best, score, reason, history)`. `best` is the draft with the highest score, the earliest one if there are several, and **not the last one**: a correction may spoil a text. `history` is the list of the scores.

The next draft is always written from the last one with its feedback.

## Expected output

```text
good at once: Outcome(best='Come on Friday at 7 pm', score=9, reason='good enough', history=[9])
    drafts: 1 | judged: 1
    the first request: ('', '')
better and better: Outcome(best='Concert on Friday at 7 pm', score=9, reason='good enough', history=[3, 6, 9])
    drafts: 3 | judged: 3
    the third request: ('Concert on Friday', 'why not 10: Concer')
against the rules: Outcome(best='Concert on Friday at 7 pm', score=9.5, reason='good enough', history=[0, 9.5])
    drafts: 2 | judged: 1
    the second request: ('Come to the best concert of your whole life!!!', '46 characters, 40 at most; no exclamation marks')
a correction may spoil: Outcome(best='Concert on Friday', score=7, reason='no progress', history=[7, 4, 7])
    drafts: 3 | judged: 3
in circles: Outcome(best='two', score=6, reason='going in circles', history=[5, 6])
    drafts: 3 | judged: 2
out of rounds: Outcome(best='c', score=3, reason='out of rounds', history=[1, 2, 3])
    drafts: 3 | judged: 3
never fit: Outcome(best='No!', score=0, reason='no progress', history=[0, 0, 0])
    drafts: 3 | judged: 0
```

The main agent has divided research into topics. Send out assistants in such a way that they work at the same time, one failure doesn't spoil everything, and the budget holds.

`await worker(topic)` returns `{"summary": …, "sources": [...], "tokens": …}`.

`await research(topics, worker, limits)` returns a `Report`:

- **The topics.** Remove the repeated ones: compare without regard to case and spaces at the ends, keep the first one as it was written (without the spaces). Take no more than `limits.topics`; the others go to `missing` with the reason `too many topics`.
- **At the same time** no more than `limits.at_once` assistants work. Use `asyncio.Semaphore`.
- **The budget.** Check it when it's an assistant's turn to begin (having received a place in the semaphore): if the tokens of the finished ones have already reached `limits.tokens`, don't start it, the reason is `no budget left`. Those that are already working carry on.
- **The time.** Each one has `limits.seconds` (`asyncio.wait_for`). The reason is `too long`.
- **A failure.** Any other exception gives the reason `failed: ` and its text. Don't repeat.
- **The result.** `findings` are pairs `(topic, summary)` **in the order of the topics**, not of finishing. Cut a summary longer than `limits.summary` characters and add `...`. `sources` are all the links without repetitions, in the order of the topics. `missing` are pairs `(topic, reason)`, also in the order of the topics; the superfluous topics are at the end. `tokens` is the sum for the finished ones.

`answer(report)` returns the text for the main agent: a line `- topic: summary` for each one found, and at the end, if something is missing, `Couldn't find out: light (too long), food (failed: 404)`.

## Expected output

```text
--- different speeds: at once 3, tokens 6000
- hall: the Green hall is free
- music: the band asks for 9000 UAH
- light: included in the price of the hall
sources: ['a.ua/halls', 'b.ua'] | finished: ['music', 'light', 'hall']
--- repeated and superfluous: at once 3, tokens 30
- hall: free
- Music: 9000
- light: included
Couldn't find out: food (too many topics), tickets (too many topics)
sources: [] | finished: ['hall', 'Music', 'light']
--- failures: at once 3, tokens 3000
- hall: free
Couldn't find out: light (too long), food (failed: 404)
sources: ['a.ua'] | finished: ['hall']
--- one at a time: at once 1, tokens 3
- a: A
- b: B
- c: C
sources: [] | finished: ['a', 'b', 'c']
--- the budget is over: at once 2, tokens 1800
- a: A
- b: B
- c: C
Couldn't find out: d (no budget left)
sources: [] | finished: ['a', 'b', 'c']
--- an essay: at once 1, tokens 1
- a: Long ago, when the agency had ...
sources: [] | finished: ['a']
--- nothing: at once 0, tokens 0

sources: [] | finished: []
```

An event agency receives letters. Build a workflow that sorts them, leads each one through its own chain with gates and passes to a person everything it can't do itself.

`model(step, text)` returns a string: the step `classify` gives the kind of the letter, and the others give a text. It sometimes makes mistakes.

`Office.ask(step, text)` calls the model and counts the requests in `self.calls`. All requests go through it.

`Office.classify(letter)` returns the kind. Take the answer without spaces and full stops at the ends, in lower case. If there's no such kind in `ROUTES`, ask once more with the addition `\n\nAnswer with one word: booking, complaint, invoice` (the kinds in alphabetical order). If that doesn't help either, return `None`.

`Office.step(name, gate, text)` does one step and returns a pair `(output, problem)`. `gate(output)` returns `None` if all is well, or a text of the problem. In case of a problem repeat the step once with the input `text + "\n\nFix this: " + problem`. If the second attempt is bad too, return it with its problem.

`Office.handle(letter)` returns a `Result`:

- the kind is unknown: `Result("human", None, letter, "unknown kind")`;
- otherwise go through the steps of the route: the output of one is the input of the next;
- a gate wasn't passed: stop, don't do the following steps, and return `Result("human", kind, text, "draft: no amount")`, where `text` is the last text that **passed** its gate (or the letter), so that the person has something good to begin with;
- the kind is in `ALWAYS_HUMAN`: do the steps, but the status is still `human`, with the reason `always checked`;
- otherwise `Result("done", kind, output, "")`.

## Expected output

```text
Result(status='done', kind='invoice', text="We'll pay 4000 UAH on Friday. Thank you!", reason='')
    4 requests: classify > facts > draft > polish
Result(status='done', kind='booking', text='The hall is free on 2027-05-07.', reason='')
    4 requests: classify > facts > facts > draft
the correction: 'We need a hall on 7 May 2027\n\nFix this: no date'
the draft was written from: 'a hall, 2027-05-07'
Result(status='human', kind='invoice', text='lights, 4000 UAH', reason='draft: no amount')
    4 requests: classify > facts > draft > draft
Result(status='human', kind='complaint', text='The band was two hours late; the client is angry.', reason='always checked')
    2 requests: classify > summary
Result(status='human', kind=None, text="Congratulations, you've won a yacht!", reason='unknown kind')
    2 requests: classify > classify
the second question: "Congratulations, you've won a yacht!\n\nAnswer with one word: booking, complaint, invoice"
Result(status='human', kind='booking', text='When do you open?', reason='facts: no date')
    4 requests: classify > classify > facts > facts
```

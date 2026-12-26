Ask the model the same question several times and take the most frequent answer. But stop as soon as the result is decided: every request costs money.

- `final_answer(text)` finds the **last** line that begins with `Answer:` (in any case; asterisks around it don't matter) and returns what follows: in lower case, without spaces around it, without a full stop at the end and without commas between digits, so `1,200.` becomes `1200`. If there's no such line, it returns `None`;
- `ask_several(ask, question, most, least=0.5)` calls `ask(question)` at most `most` times. A text without a final answer is a request made but not a vote;
- stop early when the leader is so far ahead of the second answer that even all the remaining requests couldn't make them equal;
- `share` is the votes of the winner divided by the number of requests made. If it's below `least`, `answer` is `None`: the model isn't sure. Without a single vote, return `Vote(None, 0.0, asked)`.

The last lines of the checks ask a made-up model a thousand times. Compare: different mistakes disappear in a vote, while a model that makes the same mistake more often than not only gets worse.

## Expected output

```text
42
1200
kyiv
None
Vote(answer='5', share=1.0, asked=3)
Vote(answer='5', share=0.6, asked=5)
Vote(answer=None, share=0.2, asked=5)
no answer in time: Vote(answer=None, share=0.0, asked=3)
right 60%, different wrong answer(s), up to 1: 60% are right, 1.0 requests
right 60%, different wrong answer(s), up to 9: 92% are right, 7.4 requests
right 60%, one wrong answer(s), up to 1: 60% are right, 1.0 requests
right 60%, one wrong answer(s), up to 9: 72% are right, 7.4 requests
right 40%, one wrong answer(s), up to 1: 40% are right, 1.0 requests
right 40%, one wrong answer(s), up to 9: 25% are right, 7.3 requests
```

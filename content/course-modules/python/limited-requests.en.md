You have a list of prompts and a model API that allows only a few requests at a time. Write `ask_all(prompts, ask, *, limit)`:

- `ask(prompt)` is a coroutine function: one request;
- run the requests at the same time, but at most `limit` at any moment;
- return a list of results in the order of the prompts;
- a request that fails must not stop the others: put its exception into the list in place of the answer.

`peak` in the output is the largest number of requests that ran together.

## Expected output

```text
1 ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7'] peak: 1
3 ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7'] peak: 3
100 ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7'] peak: 7
'ONE'
ValueError("can't answer 'bad two'")
'THREE'
[]
```

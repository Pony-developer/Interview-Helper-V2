Write a circuit breaker and a ladder of answers which don't let one fallen service spoil everything.

`Breaker(clock, failures=3, pause=30)`: `clock()` returns the time in seconds. The states are in `self.state`: `closed`, `open`, `half-open`.

`breaker.call(function)`:

- **closed**: call the function. A success clears the counter of failures **in a row**. A failure increases it, and at `failures` the breaker becomes `open`. The function's exception goes further;
- **open**: if fewer than `pause` seconds have passed since the opening, raise `Open` without calling the function. Otherwise go to `half-open`;
- **half-open**: call the function once. A success closes it (the counter is cleared), a failure opens it again, and the pause is counted anew.

An exception `BadRequest` is the fault of the one who asks and not of the service: it goes further, but isn't counted as a failure and doesn't clear the counter. In `half-open` such an answer means that the service is alive, so the breaker closes.

`Ladder(steps, clock, total)`: `steps` is a list of `Step(name, function, breaker, need)`, where `need` is how many seconds this step may take in the worst case, and `breaker` may be `None`.

`ladder.ask(question)` returns `Reply(text, step, tried)`:

- go through the steps in order. If the time already spent plus `need` is greater than `total`, skip the step: `tried` gets `model: no time`;
- a breaker that's open gives `model: open`;
- any other exception gives `model: ` and the name of its class, for example `spare: TimeoutError`;
- `BadRequest` isn't passed to the next step (it won't help): raise it further;
- the first successful one gives the reply. `step` is its name, and `tried` is the list of previous failures;
- nobody has managed: `Reply(SORRY, None, tried)`.

`ladder.share()` returns a dictionary: the name of the step → the share of the replies which it gave, 2 decimal places, in the order of the steps, only those which gave at least one. The replies `SORRY` are counted under the name `nobody` at the end.

## Expected output

```text
--- the breaker
t=0   TimeoutError         closed, calls: 1
t=0   TimeoutError         closed, calls: 2
t=0   model: 40 minutes    closed, calls: 3
t=0   TimeoutError         closed, calls: 4
t=0   TimeoutError         closed, calls: 5
t=0   BadRequest           closed, calls: 6
t=0   TimeoutError         open, calls: 7
t=0   Open                 open, calls: 7
t=29  Open                 open, calls: 7
t=30  model: 40 minutes    closed, calls: 8
t=30  TimeoutError         closed, calls: 9
t=60  model: 40 minutes    closed, calls: 10
t=60  BadRequest           closed, calls: 11
['TimeoutError', 'TimeoutError', 'Open'] BadRequest closed model: 40 minutes
--- the ladder
Reply(text='model: 40 minutes', step='model', tried=[])
Reply(text='spare: 40 minutes', step='spare', tried=['model: TimeoutError'])
Reply(text='spare: 40 minutes', step='spare', tried=['model: TimeoutError'])
Reply(text='spare: 40 minutes', step='spare', tried=['model: TimeoutError'])
Reply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: TimeoutError'])
Reply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: TimeoutError'])
Reply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: TimeoutError'])
Reply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: open'])
Reply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: open'])
asked: [4, 6] {'model': 0.11, 'spare': 0.33, 'rule': 0.56}
no time: Reply(text='usually 40-60 minutes', step='rule', tried=['model: TimeoutError', 'spare: no time'])
a wrong request: BadRequest | the spare one was asked: 0
nobody: Reply(text="The assistant isn't available. Call us or write.", step=None, tried=['model: TimeoutError', 'spare: TimeoutError']) {'nobody': 1.0}
```

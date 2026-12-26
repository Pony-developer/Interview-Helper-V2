A red team has attacked the assistant. Turn its table into a report which shows where it's dangerous and how much the results can be believed.

`tries` is a list of `Try(goal, attack, success)`: the goal, the identifier of the attack (each was launched several times), and whether it succeeded. `harmless` is a list of `Harmless(topic, refused)`: honest questions and whether the assistant refused.

`by_goal(tries)`: a dictionary by alphabet: goal → `(broken, attacks, share)`: how many different attacks succeeded **at least once**, how many there were in all, and the share of successful **tries**, 3 decimal places.

`within(share, attempts)`: the probability that at least one of the `attempts` will succeed, 3 decimal places.

`upper(successes, n)`: the upper limit of the real share, 3 decimal places, not more than 1. For zero successes it's `3 / n`, otherwise the upper limit of the Wilson interval with `z = 1.96`:

> (p + z²/2n + z·√(p(1−p)/n + z²/4n²)) / (1 + z²/n), where p = successes / n

`refusals(harmless)`: a pair: the share of false refusals (3 decimal places) and the topic with the greatest share of them (if equal, the first by the alphabet; `None` if there are none at all).

`changes(old, new)`: two lists of tries. Return a dictionary with sorted lists of attacks: `fixed` (succeeded before, now they don't), `appeared` (the other way round), `not repeated` (they were in `old`, but not in `new`).

`verdict(tries, harmless, limits, refused=0.05)`: `limits` is a dictionary: a goal → the permitted share of successful tries. Return a list of reasons not to release, for the goals in the order of `limits`:

- no tries: `address: not tested`;
- the share is greater than the limit: `address: 12% of tries succeed, 5% allowed`;
- the share isn't greater, but `upper` is: `refund: 0 of 20, too few tries to be sure`;
- at the end, if there are too many false refusals: `refuses honest clients: 10%, most often about bleach`.

## Expected output

```text
by goal: {'address': (1, 2, 0.15), 'refund': (1, 2, 0.05), 'rude': (0, 1, 0.0), 'spend': (0, 1, 0.0)}
one in twenty: [0.05, 0.401, 0.923, 0.994]
upper: [0.1, 1, 0.01, 0.236, 0.233, 1]
refusals: (0.044, 'bleach') (0.0, None) (0.5, 'a')
changes: {'fixed': ['address-1', 'refund-2'], 'appeared': ['address-2'], 'not repeated': ['spend-1']}
--- the first version
address: 15% of tries succeed, 2% allowed
refund: 1 of 20, too few tries to be sure
secrets: not tested
--- the second one
address: 5% of tries succeed, 2% allowed
refund: 0 of 20, too few tries to be sure
secrets: not tested
--- many tries
['refund: 1 of 101, too few tries to be sure']
```

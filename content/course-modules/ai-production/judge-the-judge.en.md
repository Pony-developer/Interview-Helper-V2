Before letting a model grade thousands of answers, check it on those that people have already graded. And then use the knowledge of its errors.

`marks` is a list of pairs `(person, judge)`; each mark is `"good"` or `"bad"`. A person is right by definition.

`check_judge(marks)` returns a dictionary, with all numbers rounded to 2 decimal places:

- `agreement`: the share of equal marks;
- `caught`: among those that are bad according to a person, the share that the judge called bad;
- `false_alarms`: among those that are good according to a person, the share that the judge called bad;
- `kappa`: agreement beyond chance, `(agreement - chance) / (1 - chance)`, where `chance` is the probability of a coincidence if both graded at random with their own shares: `share of good(person) * share of good(judge) + the same for bad`. If `chance` is 1, then `0.0`.

If there's nothing to divide by (there are no bad or no good ones), the value is `None`. Round only at the end.

`usable(check)` returns `True` if `caught` is at least 0.7, `false_alarms` is at most 0.2, and neither of them is `None`.

`true_bad_share(observed, caught, false_alarms)`: the judge called the share `observed` bad. What's the real share? The observed one consists of the bad that were caught and the good that were called bad: `observed = real * caught + (1 - real) * false_alarms`. Find `real`, limit it to the range from 0 to 1. If `caught` isn't greater than `false_alarms`, the judge is useless: `None`.

`duel(judge, a, b)` compares two answers. `judge(first, second)` returns `"first"` or `"second"`. Ask twice, swapping the places, and return `"a"`, `"b"` or `"tie"` if the judge changed its mind.

`tournament(judge, pairs)` returns a dictionary with the number of `a`, `b` and `tie`, and also `first`: the share of all the questions in which the judge chose the one that stood first (2 decimal places). About 0.5 is normal, much more means that it looks at the place.

## Expected output

```text
attentive         {'agreement': 0.93, 'caught': 0.87, 'false_alarms': 0.06, 'kappa': 0.75} usable
always says good  {'agreement': 0.9, 'caught': 0.0, 'false_alarms': 0.0, 'kappa': 0.0} not usable
picky             {'agreement': 0.6, 'caught': 1.0, 'false_alarms': 0.44, 'kappa': 0.2} not usable
tosses a coin     {'agreement': 0.5, 'caught': 0.5, 'false_alarms': 0.5, 'kappa': 0.0} not usable
only good ones: {'agreement': 1.0, 'caught': None, 'false_alarms': 0.0, 'kappa': 0.0} False
--- the real share of bad ones
the judge says 18%, in reality: 0.148
the judge says 5%, in reality: 0.0
the judge says 95%, in reality: 1.0
the judge says 30%, in reality: 0.6
the judge says 50%, in reality: None
--- duels
honest          ['a', 'b', 'tie', 'b'] {'a': 1, 'b': 2, 'tie': 1, 'first': 0.62}
lazy            ['tie', 'tie', 'tie', 'tie'] {'a': 0, 'b': 0, 'tie': 4, 'first': 1.0}
fair_but_first  ['a', 'b', 'tie', 'b'] {'a': 1, 'b': 2, 'tie': 1, 'first': 0.62}
```

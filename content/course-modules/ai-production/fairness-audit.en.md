A model decides who's allowed to pay after delivery. Check whether it treats age groups equally, and don't jump to conclusions.

`rows` is a list of `Row(group, experience, approved, good)`: the age group, `new` or `regular`, whether the model approved, and whether the person really paid.

`rates(rows)`: a dictionary by alphabet: group → `(n, approved, tpr, fpr)`: how many, the share of approved, the share of approved among those who paid, and among those who didn't. The shares are rounded to 2 decimal places; if there's nobody to count among, `None`.

`impact(rows, minimum=30)`: the lowest share of approved divided by the highest, 2 decimal places, only among the groups with at least `minimum` rows. Fewer than two such groups: `None`. If the highest is 0, it's 1.0.

`small(rows, minimum=30)`: a sorted list of the groups about which nothing can be said.

`difference(rows, a, b)`: how many standard errors separate the shares of approved of `a` and `b`: `(pa - pb) / sqrt(p * (1 - p) * (1/na + 1/nb))`, where `p` is their common share; 1 decimal place. If `p` is 0 or 1, it's 0.0.

`within(rows)`: a dictionary by alphabet: experience → `impact` of the rows with this experience.

`conclusion(rows)`:

- `impact` is `None`: `not enough data`;
- `impact >= 0.8`: `no signs`;
- take the groups (not small) with the lowest and the highest share (if equal, the first by the alphabet). If the absolute `difference` is less than 2: `may be chance`;
- if in all the values of `within` the impact is `None` or at least 0.8: `explained by experience`;
- otherwise `unequal: regular`, with a list of experiences, separated by a comma, where the impact is less than 0.8.

"Explained" doesn't mean "justified": perhaps the requirement of experience itself is unfair to some people. But it's a different conversation and a different correction.

## Expected output

```text
rates: {'old': (50, 0.8, 1.0, 0.5), 'teen': (5, 0.0, 0.0, None), 'young': (40, 0.5, 0.67, 0.0)}
impact: 0.62 0.0 None | small: ['teen']
nobody approved: 1.0
difference: -3.0 3.0 0.0
equal: 0.92, within {'new': 0.92} -> no signs
few people: 0.75, within {'new': 0.75} -> may be chance
one group: None, within {'new': None} -> not enough data
a different experience: 0.63, within {'new': 0.98, 'regular': 0.98} -> explained by experience
a different treatment: 0.55, within {'new': 0.96, 'regular': 0.67} -> unequal: regular
hidden: 0.91, within {'new': 0.5, 'regular': 0.78} -> no signs
```

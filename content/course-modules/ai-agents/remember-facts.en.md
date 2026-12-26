Write the memory of an agent about one user. The main thing isn't how to write down but how to deal with contradictions, ageing and secrets.

`remember(key, value, source, day, days=None, always=False)` saves a `Fact` and returns what happened. `source` is `"user"` or `"agent"`; `days` is how many days the fact is valid. Check in this order:

1. `is_secret(value)`: save nothing, `refused: looks like a secret`;
2. the fact with this key is alive on that day, and it has the same value: update its day and term, `confirmed`. If the user confirms a guess of the agent, the source becomes `user`; the other way round it stays `user`. `always` stays if it was there or has been given now;
3. a live fact said by the user can't be replaced by the agent: `kept: the user said <value>`;
4. there's such a key (even an outdated one): move the old fact to `self.past`, save the new one, `replaced`;
5. otherwise `saved`.

`alive(fact, day)`: a fact without a term is always alive, and one with a term is alive while `day - fact.day < fact.days`.

`recall(question, day, limit)` returns lines like `- diet: allergic to nuts (user, 90 days ago)`:

- only live facts;
- first **all** the facts marked `always`, by key, even if there are more of them than `limit`;
- then, while there are fewer than `limit` lines, the others by score. The score is how many different words of the question occur in the key or the value (`words`), plus the freshness `0.5 ** (age / 30)`. Facts without common words aren't taken. If equal, by key.

`forget(key)` deletes the fact **and everything about it in `self.past`**. It returns how many records were deleted.

## Expected output

```text
diet = 'the son is allergic to nuts' (user, day 1): saved
budget = '8000 UAH for a party' (user, day 10): saved
budget = '12000 UAH for a party' (user, day 60): replaced
budget = '5000 UAH for a party' (agent, day 70): kept: the user said 12000 UAH for a party
music = 'likes quiet jazz' (agent, day 20): saved
music = 'likes quiet jazz' (user, day 80): confirmed
music = 'likes loud rock' (agent, day 81): kept: the user said likes quiet jazz
holiday = 'away, no calls' (user, day 85): saved
card = '4111 1111 1111 1111' (user, day 85): refused: looks like a secret
hall = 'liked the Attic for a small party' (agent, day 40): saved
past: [('budget', '8000 UAH for a party')]
'Which music for the party?', day 90:
   - diet: the son is allergic to nuts (user, 89 days ago)
   - hall: liked the Attic for a small party (agent, 50 days ago)
   - budget: 12000 UAH for a party (user, 30 days ago)
'Order a cake', day 90:
   - diet: the son is allergic to nuts (user, 89 days ago)
   - budget: 12000 UAH for a party (user, 30 days ago)
   - hall: liked the Attic for a small party (agent, 50 days ago)
'Can we have calls today?', day 90:
   - diet: the son is allergic to nuts (user, 89 days ago)
   - holiday: away, no calls (user, 5 days ago)
'Can we have calls today?', day 95:
   - diet: the son is allergic to nuts (user, 94 days ago)
'a party', day 90:
   - diet: the son is allergic to nuts (user, 89 days ago)
holiday = 'away, no calls' (agent, day 95): replaced
diet = 'the son is allergic to nuts' (agent, day 96): confirmed
still always: True user | the second holiday: agent
forget: 2 0 | ['diet', 'hall', 'holiday', 'music'] ['holiday']
```

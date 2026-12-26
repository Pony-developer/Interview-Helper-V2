Write a canary release which moves forward by itself while everything's fine, and goes back by itself when it's bad.

`bucket(user, name)` is a number from 0 to 99: `int(sha256(f"{name}:{user}".encode()).hexdigest(), 16) % 100`.

`Canary(name, stages, need)`: `stages` are the shares in per cent, `[1, 5, 25, 100]`, `need` is how many requests **from the beginning of the stage** each group has to have before a decision is made.

`version(user)` returns `"new"` if the bucket is less than the current share, otherwise `"old"`. After a return it's `"old"` for everyone.

`record(user, ok, seconds)` adds a request to the group which the user belongs to now. The counters are cleared when moving to the next stage.

`step()` returns the decision and writes it to `self.log`:

- the work is over (`done` or `rolled back`): return this status, don't add anything to the log;
- **a quick return**: if the new group already has at least 20 requests, and its share of errors is greater than the old one's by more than 0.10 (without waiting for `need`): `rolled back: errors 40% against 2%`;
- some group doesn't have `need` requests yet: `wait: 12/100`, where the number is the smaller group. At 100% there's no old group, so only the new one is looked at, and the comparison is made with the **last known** numbers of the old one;
- the new group's share of errors is greater by more than 0.02: `rolled back: errors 5% against 1%`;
- the average time of the new one is more than 1.3 times greater: `rolled back: 3.0 s against 1.0 s`;
- otherwise move on: `5% -> 25%`, and after the last stage `done`.

`self.status` is `running`, `rolled back` or `done`. In `log` there are the full texts of the decisions without repeating the same `wait` in a row (the same as any other line).

If the old group is empty (has never been recorded), consider that its errors are 0 and don't compare the time.

## Expected output

```text
shares: [15, 85, 479, 2000] | always the same: True
--- everything's fine
wait: 28/100
wait: 39/100
wait: 60/100
wait: 85/100
5% -> 25%
25% -> 100%
done
= done; the new version answered 3222 times; now: ['new']
after the end: done | the log hasn't grown: 7
--- it fails often
rolled back: errors 39% against 1%
= rolled back; the new version answered 28 times; now: ['old']
--- a few more errors
wait: 28/100
wait: 39/100
wait: 60/100
wait: 85/100
rolled back: errors 4% against 1%
= rolled back; the new version answered 113 times; now: ['old']
--- slow
wait: 28/100
wait: 39/100
wait: 60/100
wait: 85/100
rolled back: 1.5 s against 1.0 s
= rolled back; the new version answered 113 times; now: ['old']
--- without the old group: done done
nobody yet: wait: 0/1000 wait: 0/1000 ['wait: 0/1000']
```

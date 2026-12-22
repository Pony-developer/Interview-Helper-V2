When intuition and calculation disagree, simulate. The random generator is given; with a fixed seed, everybody gets the same results.

- `estimate(trial, n)`: call `trial()` n times and return the share of `true` results.
- `sharedBirthday(people)`: one trial: give each person a random day from 0 to 364, and return whether two are equal.
- `threeDoors(change)`: one trial of the game with the three doors; return whether you win. The host never opens your door or the one with the car.
- `falseAlarmShare(n)`: simulate n requests: 1 in 1,000 is an attack; the detector sounds for 99% of attacks and for 2% of normal requests. Return the share of alarms that are **false**.

The output checks whether your results lie in the right range, so small differences in the order of random calls don't matter.

## Expected output

```text
a fair coin: ok
23 people: ok
50 people: ok
doors, stay: ok
doors, change: ok
false alarms: ok
```

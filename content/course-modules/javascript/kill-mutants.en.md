The function `grade(score)` turns points (0–100) into a mark: 90 and more `A`, 75 and more `B`, 60 and more `C`, the rest `F`; a value outside 0–100 or not a whole number throws `RangeError`.

Write `check(grade)`: run your own checks and **return `true` if the implementation is correct**, `false` if you found a mistake. Don't look at the code of the mutants: think which borders could be broken. Your function must accept the real one and reject all six mutants.

## Expected output

```text
real accepted: true
A from 91    killed
B from 76    killed
C from 61    killed
accepts 101  killed
accepts -1   killed
accepts 50.5 killed
```

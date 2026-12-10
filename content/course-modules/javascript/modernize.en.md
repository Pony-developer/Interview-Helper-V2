This ES5 code works, but has two bugs: it treats valid `0` and `""` as missing, and it changes the original array. Rewrite the function `summary` in modern JavaScript (destructuring, `?.`, `??`, `toSorted` or spread, template literals) and fix both bugs.

## Expected output

```text
Lviv: cake=90UAH, tea=40UAH (-10%)
[ 'tea', 'cake' ]
Lviv: cake=90, tea=40 (-0%)
:  (-10%)
unknown:  (-10%)
```

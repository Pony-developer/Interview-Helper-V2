Users mistype. Write:

- `distance(a, b)`: the Levenshtein distance, the least number of single-character insertions, deletions and replacements turning `a` into `b`;
- `suggest(word, dictionary, max = 2)`: words at distance `max` or less, ignoring case, the closest first, then alphabetically.

## Expected output

```text
3 3 0 1
[ 'javascript' ]
[ 'java' ] [] [ 'Jest' ]
```

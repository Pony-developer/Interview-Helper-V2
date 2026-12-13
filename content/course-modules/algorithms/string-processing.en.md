Three everyday string tasks.

1. `Compress(s)`: run-length encoding. For every run of the same character write the character, then its length if it's more than 1: `aaabccdddd` → `a3bc2d4`. Use the "run" loop: `j` moves while `s[j] == s[i]`, then `i = j`. Build the result with a `StringBuilder`.
2. `MinWindow(s, t)`: the shortest substring of `s` containing every character of `t`, counting repeats; `""` if there is none. Keep `need[c]` (missing copies of `c`, negative when the window has extra) and `missing` (how many characters of `t` are still missing). Grow the window to the right; while `missing == 0`, record the window and shrink it from the left, giving characters back.
3. `IsIPv4(s)`: four parts separated by dots; each part is 1–3 digits, has no leading zero (except `0` itself), and is at most 255. Check the characters by hand rather than with `int.Parse`, which accepts signs and spaces.

## Expected output

```text
[a3bc2d4] [abc] [] [z12]
BANC [] aa t stri
True True False False False False False True False False
```

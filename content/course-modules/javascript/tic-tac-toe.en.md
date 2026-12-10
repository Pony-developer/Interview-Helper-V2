A board is a string of 9 characters: `X`, `O` and `.`. Write `judge(board)`, which returns:

- `"invalid"`, if such a position is impossible: X goes first, players take turns, and nobody moves after a victory;
- `"X wins"` or `"O wins"`;
- `"draw"`, if the board is full;
- `"next: X"` or `"next: O"`.

## Expected output

```text
......... next: X
X...O.... next: X
XXXOO.... X wins
XOXOOXXXO draw
OOOXX.X.. O wins
XX....... invalid
XXXOOO... invalid
O........ invalid
XXXOO.O.. invalid
XOXOXOXOX X wins
```

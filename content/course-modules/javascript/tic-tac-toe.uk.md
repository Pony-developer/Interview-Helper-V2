Поле — рядок із 9 символів: `X`, `O` і `.`. Напишіть `judge(board)`, яка повертає:

- `"invalid"`, якщо така позиція неможлива: X ходить першим, гравці чергуються, після перемоги ніхто не ходить;
- `"X wins"` або `"O wins"`;
- `"draw"`, якщо поле заповнено;
- `"next: X"` або `"next: O"`.

## Очікуваний вивід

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

A robot understands commands like `forward 3`. The code has a growing `switch`, and every new command makes it worse. Rewrite it with an **object of functions**, and add the missing commands:

- `forward N`, `back N` move in the current direction (N is 1 by default);
- `left`, `right` turn by 90°;
- `repeat N command...` executes a command N times;
- `home` returns to `0,0`, facing north.

`run(program)` gets a string with commands separated by `;` and returns `"x,y direction"`. An unknown command throws `Error("Unknown command: x")`. North increases `y`, east increases `x`.

## Expected output

```text
0,3 north
3,1 west
-2,1 north
0,6 west
0,-2 north
Unknown command: jump
```

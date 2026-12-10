Write `pipe(...fns)`. It returns a function that passes its argument through all functions from left to right. With no functions it returns the argument unchanged.

Use it to build `slugify`, which trims a title, lowercases it and replaces spaces with dashes.

## Expected output

```text
hello-big-world
50
same
```

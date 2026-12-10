Two proxies:

- `smart(array)`: negative indexes count from the end both for reading and writing (`arr[-1]`), and everything else works as usual;
- `readonly(obj)`: any attempt to write or delete throws `TypeError("read-only")`, also in nested objects.

## Expected output

```text
z x x undefined
4 x-y-end-more [ 1, 1, 3, 4 ]
80 h
TypeError read-only
TypeError read-only
TypeError read-only
```

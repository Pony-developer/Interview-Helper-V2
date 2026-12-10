Write the class `LinkedList`:

- `add(value)` appends to the end and returns `this`;
- the list is iterable, so `for...of` and spread work, and it may be iterated several times;
- `size` is a getter;
- the generator `reversed()` yields values from the end.

## Expected output

```text
[ 'a', 'b', 'c' ] 3
a [ 'b', 'c' ]
c < b < a
[] 0
```

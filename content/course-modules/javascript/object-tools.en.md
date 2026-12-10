Write four small tools that return new objects:

- `pick(obj, keys)` keeps only the listed keys that exist;
- `omit(obj, keys)` removes the listed keys;
- `invert(obj)` swaps keys and values;
- `diff(a, b)` lists, in alphabetical order, the keys whose values differ (compare with `Object.is`).

## Expected output

```text
{ id: 1, name: 'Ann' }
{ id: 1, name: 'Ann' }
{ x: 'a', y: 'b' }
[ 'b', 'c' ]
```

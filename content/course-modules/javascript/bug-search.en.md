A search over products has four bugs:

1. it sometimes misses every second match;
2. a search for `c++` or `(new)` crashes;
3. the first product is never counted as found by `position`;
4. the query should ignore case and surrounding spaces.

## Expected output

```text
lamp -> [ 'Lamp (new)', 'lamp old', 'LAMP' ]
 c++  -> [ 'C++ guide', 'c++ tricks' ]
(new) -> [ 'Lamp (new)' ]
zzz -> []
#1 #5 not found
```

State in React and Redux must not be mutated. Write `setIn(source, path, value)`, which returns a new object with `value` at `path` (an array of keys):

- the source is never changed;
- only the objects **along the path** are copied, everything else keeps its reference;
- arrays stay arrays;
- missing levels are created: an array when the key is a number, otherwise an object;
- if the value is already there, the **same** object is returned, so React can skip a render.

**What the interviewer looks at:** do you understand why references matter? A deep clone passes the first check and fails the second.

Expected output:

```text
Lviv Kyiv
true false
true [{"id":1,"done":false},{"id":2,"done":true}]
true false
{"filters":{"tags":["new"]}}
true
```

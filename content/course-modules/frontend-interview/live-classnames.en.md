Many React projects use a tiny helper that builds a `class` attribute. Write `classNames(...args)`:

- strings and numbers are added as they are;
- an object adds every **key** whose value is truthy;
- an array is processed by the same rules, at any depth;
- falsy arguments (`null`, `undefined`, `false`, `""`, `0`) are skipped.

The names are joined with one space, and the result never has extra spaces.

**What the interviewer looks at:** recursion for arrays, the order of the checks (`typeof null` is `"object"`, and an array is an object too).

Expected output:

```text
btn btn-primary
btn active
a b
card card-lg shadow mt-4
col 2
""
```

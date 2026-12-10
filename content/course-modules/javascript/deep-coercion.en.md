You now know the everyday rules. Here is the algorithm itself, so that strange-looking results become predictable.

## How == decides

For `a == b`, in this order:

1. The same type: compare as `===`.
2. `null` and `undefined` are equal to each other and to **nothing else**.
3. A number and a string: the string becomes a number.
4. A boolean with anything: **the boolean becomes a number**, start again.
5. An object with a primitive: the object becomes a primitive, start again.
6. Otherwise `false`.

Let's explain the famous `[] == ![]`, which is `true`:

| Step | Expression | Why |
| --- | --- | --- |
| 1 | `[] == false` | `!` goes first; any object is truthy |
| 2 | `[] == 0` | rule 4 |
| 3 | `"" == 0` | rule 5: `[].toString()` is `""` |
| 4 | `0 == 0` | rule 3 |
| 5 | `true` | |

Rule 4 is the main source of surprises. `"2" == true` is false, because `true` becomes `1`. Never compare with `== true`.

## How an object becomes a primitive

```js
const loud = {
  valueOf() { console.log("valueOf"); return 10; },
  toString() { console.log("toString"); return "ten"; },
};
console.log(loud * 2);      // valueOf, 20
console.log(`${loud}`);     // toString, ten
console.log(loud + "!");    // valueOf, 10!  (binary plus has the "default" hint)
```

The only built-in type that treats the `default` hint as a string is `Date`.

## Less-than with strange operands

`null >= 0` is `true` and `null == 0` is `false`. A contradiction? No: comparisons turn `null` into 0, while `==` has the special rule 2. And `undefined` becomes `NaN`, so any comparison with it is false.

## + and other operators

```js
console.log([] + []);        // ""   both became empty strings
console.log([1] * [2]);      // 2    "1" * "2"
console.log({} + []);        // [object Object]
console.log("b" + "a" + +"a" + "a"); // baNaNa
```

## The practical conclusion

Coercion isn't chaos but a short algorithm. Even so, code should be understood without it: write `Number(x)`, `String(x)`, `Boolean(x)` and `===`.

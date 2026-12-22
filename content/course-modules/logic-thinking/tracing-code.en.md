## Be the machine

Before you can reason about a program in general, you have to be able to run it in your head, exactly. That's harder than it sounds. We don't read the code that's there, but the code we expect.

A **trace table** prevents that: one column per variable, one row per step.

```js
function mystery(a) {
  let x = a[0];
  let c = 1;
  for (let i = 1; i < a.length; i++) {
    if (c === 0) { x = a[i]; c = 1; }
    else if (a[i] === x) c++;
    else c--;
  }
  return x;
}
```

For `[3, 3, 5, 5, 5]`:

| i | a[i] | c before | branch | x | c after |
|---|---|---|---|---|---|
| – | – | – | start | 3 | 1 |
| 1 | 3 | 1 | same | 3 | 2 |
| 2 | 5 | 2 | different | 3 | 1 |
| 3 | 5 | 1 | different | 3 | 0 |
| 4 | 5 | 0 | c is 0 | 5 | 1 |

It returns 5, the element that occurs more than half the time. (Boyer and Moore's majority vote.) After two or three traces you begin to see *why*: different elements cancel each other in pairs, and a majority can't be cancelled completely.

That's what traces are for. They aren't a way to run programs, but a way to get an idea about them.

## Rules for a useful trace

1. **Small, but not trivial input.** Three to five elements, with one interesting thing: a duplicate, an exchange, an exit in the middle.
2. **Write the value, not the expression.** `c = 0`, not `c = c - 1`.
3. **One row per iteration**, always at the same moment: say, at the moment the loop condition is checked.
4. **Record which branch was taken.** Most surprises are there.
5. **Don't skip "obvious" steps.** That's where the bug lives, because it's where nobody looks.

## State, and what changes it

At each point in the execution, a program has a **state**: the values of all variables. A statement changes the state; a condition only looks at it. What makes code hard isn't its length but the number of states you must keep in mind:

- a variable assigned once can be forgotten after you've read its line;
- a variable changed in a loop has to be tracked;
- a variable changed from outside (another function, another thread, a callback) has to be feared.

So `const` isn't pedantry; it removes a column from the trace table.

## Aliases

```js
const a = [1, 2];
const b = a;
b.push(3);
console.log(a.length);   // 3
```

There's one list with two names. In a trace, draw objects as boxes and variables as arrows. A table with separate columns for a and b would lie to you.

The same thing in disguise:

```js
const grid = Array(3).fill([]);   // three arrows to one array
grid[0].push("x");                // …and "x" appears in every row
```

## Recursion

For a recursive function draw the tree of calls, with the return value on each edge:

```js
const f = (n) => (n < 2 ? n : f(n - 1) + f(n - 2));
```

```text
f(4)
├─ f(3)
│  ├─ f(2) ─ f(1)=1, f(0)=0 → 1
│  └─ f(1)=1                → 2
└─ f(2) ─ f(1)=1, f(0)=0    → 1
                     total  → 3
```

The tree shows the result, and at a glance it shows the waste as well: f(2) is computed twice.

## Off by one

Most tracing errors, and most loop errors, are about edges. For every loop, ask four questions:

| Question | `for (let i = 0; i < n; i++)` |
|---|---|
| Which value has i in the **first** round? | 0 |
| Which in the **last**? | n − 1 |
| **How many** rounds are there? | n |
| Which value has i **after** the loop? | n |

From a to b *inclusive* there are b − a + 1 numbers. A fence 10 metres long with a post every metre has 11 posts. With **half-open** ranges, [a, b): including a but not b, the count is simply b − a, neighbouring ranges fit together without overlap, and an empty range is [a, a). That's why most languages count this way.

## Summary

- Trace with a table, on a small interesting input, at a fixed moment.
- Values that never change needn't be tracked. Make most of them so.
- Two names may point to one object.
- For each loop: first, last, how many, after.

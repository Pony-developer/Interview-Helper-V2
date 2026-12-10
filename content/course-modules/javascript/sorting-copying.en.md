## The default sort is alphabetical

Without a comparator `sort` turns elements into strings:

```js
console.log([10, 9, 1].sort());                // [ 1, 10, 9 ]
console.log([10, 9, 1].sort((a, b) => a - b)); // [ 1, 9, 10 ]
```

The comparator returns a **negative** number when `a` goes first, **positive** when `b` goes first, and **zero** when the order doesn't matter. Returning a boolean (`a > b`) is a bug.

```js
const people = [
  { name: "Ira", age: 30 },
  { name: "Ann", age: 25 },
  { name: "Bob", age: 30 },
];
people.sort((a, b) => b.age - a.age || a.name.localeCompare(b.name));
console.log(people.map((p) => p.name)); // [ 'Bob', 'Ira', 'Ann' ]
```

`||` gives a second criterion: if the ages are equal (0), compare names. The sort is **stable**: equal elements keep their order.

## Mutating or not?

| Changes the array | Returns a new array instead |
| --- | --- |
| `sort` | `toSorted` |
| `reverse` | `toReversed` |
| `splice` | `toSpliced` |
| `arr[i] = x` | `with(i, x)` |
| `push` | `[...arr, x]` |
| `fill`, `copyWithin` | |

```js
const scores = [3, 1, 2];
const sorted = scores.toSorted((a, b) => a - b);
console.log(scores, sorted);       // [ 3, 1, 2 ] [ 1, 2, 3 ]
console.log(scores.with(0, 99));   // [ 99, 1, 2 ]
```

Mutation is a problem when somebody else holds the same array: a parameter of your function, state in React. Sorting a prop in place is a classic React bug.

## Useful idioms

```js
const nums = [3, 1, 3, 2];
console.log([...new Set(nums)]);  // [ 3, 1, 2 ] unique values
console.log(Math.max(...nums));   // 3
console.log([[1], [2, [3]]].flat(Infinity)); // [ 1, 2, 3 ]
const i = nums.indexOf(1);
if (i !== -1) nums.splice(i, 1);  // remove one value
console.log(nums);                // [ 3, 3, 2 ]
```

`Math.max(...hugeArray)` can overflow the stack at around a hundred thousand elements; use `reduce` there.

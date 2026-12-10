An array is an ordered list. It is an object with numeric keys and a special `length` property.

```js
const list = ["a", "b", "c"];
console.log(list[0], list.at(-1), list.length); // a c 3
console.log(list[10]);                          // undefined, no error
```

## Adding and removing

| Where | Add | Remove | Speed |
| --- | --- | --- | --- |
| End | `push(x)` | `pop()` | fast |
| Start | `unshift(x)` | `shift()` | slow: every element moves |
| Middle | `splice(i, 0, x)` | `splice(i, count)` | slow |

Because of `push`/`pop` an array works as a **stack**; with `push`/`shift` it works as a **queue** (fine for small ones).

## slice and splice

One letter, a big difference: `slice` **copies** a part, `splice` **cuts the array itself**.

```js
const nums = [1, 2, 3, 4, 5];
console.log(nums.slice(1, 3));  // [ 2, 3 ], nums is unchanged
console.log(nums.splice(1, 2)); // [ 2, 3 ], removed
console.log(nums);              // [ 1, 4, 5 ]
```

## Creating

```js
console.log(Array.from({ length: 3 }, (_, i) => i * 10)); // [ 0, 10, 20 ]
console.log([..."abc"]);            // [ 'a', 'b', 'c' ]
console.log(new Array(3).fill(0));  // [ 0, 0, 0 ]
const bad = new Array(2).fill([]);  // the same inner array twice!
bad[0].push("x");
console.log(bad);                   // [ [ 'x' ], [ 'x' ] ]
```

`new Array(3)` makes three **holes**, not three `undefined` values, and `map` skips holes. Use `Array.from` instead.

## Copies and comparison

```js
const a = [1, 2];
const same = a;        // the same array, two names
const copy = [...a];   // a new array
copy.push(3);
console.log(a, same === a, copy === a); // [ 1, 2 ] true false
console.log([] === []);                 // false: different objects
```

Arrays are compared by reference. To compare the contents, compare element by element.

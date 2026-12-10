A recursive function calls itself on a **smaller** version of the problem. Every recursion needs two parts:

1. a **base case** that returns without calling itself;
2. a **recursive step** that moves towards the base case.

```js
function factorial(n) {
  if (n <= 1) return 1;          // base case
  return n * factorial(n - 1);   // step
}
console.log(factorial(5)); // 120
```

## The call stack

Each call waits for the next one and occupies a frame on the **call stack**. `factorial(5)` keeps five frames alive at the same time. The stack is limited (roughly ten thousand frames), and going over it throws `RangeError: Maximum call stack size exceeded`. The specification describes tail-call optimisation, but only Safari implements it, so don't count on it.

## Where recursion shines

Use a loop for flat repetition. Use recursion when the **data is nested**: folders, comments with replies, the DOM, JSON.

```js
const menu = {
  title: "Root",
  children: [
    { title: "Docs", children: [{ title: "API", children: [] }] },
    { title: "Blog", children: [] },
  ],
};
function print(node, depth = 0) {
  console.log("  ".repeat(depth) + node.title);
  for (const child of node.children) print(child, depth + 1);
}
print(menu);
```

An empty `children` array is the base case here: the loop simply doesn't run.

## The cost of naive recursion

```js
const fib = (n) => (n < 2 ? n : fib(n - 1) + fib(n - 2));
```

`fib(40)` makes over 300 million calls because the same values are computed again and again. Remembering results (**memoization**) or a simple loop reduces that to 40 steps.

## From recursion to a loop

Any recursion can be rewritten with your own stack (an array). This is how you avoid a stack overflow on very deep data:

```js
function countNodes(root) {
  const stack = [root];
  let count = 0;
  while (stack.length) {
    const node = stack.pop();
    count++;
    stack.push(...node.children);
  }
  return count;
}
```

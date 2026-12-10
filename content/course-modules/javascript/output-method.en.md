Such questions are in nearly every interview. They're not about memory but about method: play the engine, step by step, on paper.

## Four questions to ask

1. **Scope.** Where is the variable declared? Is it `var`, `let` or a function? Has its line been reached?
2. **Call.** How is the function called: with a dot, plainly, with `new`? Is it an arrow?
3. **Types.** Which operator is it, and what does it convert to?
4. **Time.** What is synchronous, what is a microtask, what is a task?

## Asynchronous code: draw three columns

```js
console.log("a");
setTimeout(() => console.log("b"), 0);
Promise.resolve().then(() => console.log("c")).then(() => console.log("d"));
(async () => {
  console.log("e");
  await null;
  console.log("f");
})();
console.log("g");
```

| Right now | Microtasks | Tasks |
| --- | --- | --- |
| a | c (puts d in the queue) | b |
| e | f | |
| g | d | |

Read it column by column: `a e g`, then `c f d`, then `b`.

The frequent mistakes: forgetting that the code of an `async` function **before the first `await`** is synchronous, as is the function inside `new Promise`.

## Closures: draw the variables

For each function write down **which variable** it looks at, not what is in it now. Three functions from a loop with `var` look at one variable; with `let`, at three.

## Say it aloud

At an interview the answer itself is worth half of the mark. The other half is the explanation: "`this` is lost here because the method was passed without its object". If you've made a mistake but reason correctly, that's usually forgiven.

In the quizzes below, decide on your own answer **before** looking at the options.

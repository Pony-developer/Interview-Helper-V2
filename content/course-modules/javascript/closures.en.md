A **closure** is a function together with the variables that surrounded it when it was created. The function keeps access to them even after the outer function has returned.

```js
function createCounter() {
  let count = 0;
  return () => ++count;
}
const a = createCounter();
const b = createCounter();
console.log(a(), a(), b()); // 1 2 1
```

`createCounter` has finished, yet `count` lives, because the returned function still refers to its environment. Each call of `createCounter` made a new environment, so `a` and `b` count separately.

## It remembers the variable, not the value

```js
let name = "Ann";
const hello = () => console.log("Hi,", name);
name = "Bob";
hello(); // Hi, Bob
```

## What it is used for

**Private data.** Nobody can touch `balance` except through the methods:

```js
function createAccount(balance) {
  return {
    deposit(sum) { balance += sum; },
    get total() { return balance; },
  };
}
const acc = createAccount(100);
acc.deposit(50);
console.log(acc.total, acc.balance); // 150 undefined
```

**Configured functions.** `const addTax = (rate) => (sum) => sum * (1 + rate);`

**Callbacks** that remember their context: every event handler and `setTimeout` you write is a closure.

## The loop trap

```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log("var", i));  // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log("let", j));  // 0 1 2
```

`var` creates one variable for the whole loop, and by the time the callbacks run it is 3. `let` creates a fresh variable **for each iteration**. This is probably the most asked JavaScript interview question.

## Memory

While the closure is alive, the variables it uses are alive. Usually that is what you want, but a forgotten event listener or timer can hold a huge array for hours. Remove listeners and clear timers you no longer need.

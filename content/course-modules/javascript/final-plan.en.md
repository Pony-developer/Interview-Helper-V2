You have reached the end of the course. Four bigger tasks and a final test are ahead. Each of them brings several modules together.

| Project | What it trains |
| --- | --- |
| A calculator with brackets | strings, regular expressions, recursion, errors |
| A task planner | graphs, promises, concurrency |
| A reactive spreadsheet | closures, `Map`, observers, caching |
| A to-do application without a screen | classes, immutability, storage, undo |

## A method that works

1. **Read the task twice** and look at the expected output. It is the specification.
2. **Find the smallest first step** that can be checked. For the calculator it is "add two numbers".
3. **Make it work**, then make it right, then, if needed, make it fast.
4. **Run often.** Ten small runs are quicker than one big one.
5. **When stuck**, explain the problem aloud to anybody, even a rubber duck. Print intermediate values.

## Dividing a big problem

Nearly every program is three steps: **input → transformation → output**. Write the transformation as pure functions, and they can be tested without anything else.

```js
// not one function of a hundred lines but three of ten
const tokens = tokenize("1 + 2 * 3");   // [1, "+", 2, "*", 3]
const tree = parse(tokens);             // { op: "+", left: 1, right: { op: "*", ... } }
const result = evaluate(tree);          // 7
```

## What next

- Build something of your own and publish it: a habit tracker, a quiz, a game. An unfinished project of your own teaches more than a tenth course.
- Read other people's code: small libraries such as `mitt` or `nanoid` fit on one screen.
- **MDN** is the main reference, **javascript.info** a detailed textbook, and the *You Don't Know JS* books go deep into the mechanics of the language.
- In this application: the *Frontend Interview Preparation* course and mock interviews.

JavaScript is the only programming language that every browser runs natively. It also runs on servers (Node.js, Deno, Bun), in mobile apps and in desktop programs. One language, many **host environments**.

## The language and its host

It helps to separate two things that beginners often mix up:

| Part | Who defines it | Examples |
| --- | --- | --- |
| The language core | The ECMAScript specification | variables, functions, objects, promises |
| The host environment | The browser or Node.js | `document`, `fetch`, `fs`, `process` |

`console.log` and `setTimeout` feel like part of JavaScript, but they come from the host. That is why `document` doesn't exist in Node and `fs` doesn't exist in a browser.

## How the code runs

A JavaScript **engine** (V8 in Chrome and Node, SpiderMonkey in Firefox, JavaScriptCore in Safari) does three things:

1. **Parses** the whole file first. A syntax error on the last line prevents the first line from running.
2. **Compiles** it to bytecode.
3. **Executes** it, and recompiles the hottest functions into fast machine code while the program runs (JIT compilation).

So "interpreted language" is only half true: modern JavaScript is compiled, just at the last possible moment.

```js
console.log("This line never runs");
let broken = ;   // SyntaxError found before execution starts
```

## Versions

A committee called **TC39** publishes a new edition of the standard every year. The big jump was ES2015 (ES6), which brought `let`, `const`, arrow functions, classes, promises and modules. New features never break old pages: backwards compatibility is the first rule of the web. That is also why historical mistakes such as `typeof null === "object"` stay forever.

## Strict mode

Because old behaviour can't be removed, the language offers an opt-in cleanup: `"use strict"` at the top of a file or function. It turns silent failures into errors. ES modules and class bodies are always strict, so in modern code you get it for free. All practices in this course run in strict mode.

```js
"use strict";
total = 5;   // ReferenceError: without strict mode this would create a global
```

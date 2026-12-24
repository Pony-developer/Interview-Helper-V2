import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const scopeClosuresModule: ModuleDef = {
  slug: "scope-closures",
  title: L("Scope and closures", "Область видимості та замикання"),
  slides: [
    lecture("lexical-scope", L("Lexical scope and hoisting", "Лексична область видимості та підняття")),
    lecture("closures", L("Closures", "Замикання")),
    lecture("module-pattern", L("Global scope, IIFE and the module pattern", "Глобальна область, IIFE і патерн «модуль»")),
    lecture("function-objects", L("Functions are objects", "Функція — це об'єкт")),
    jsPractice({
      slug: "counter-factory",
      title: L("Practice: A counter with private state", "Практика: Лічильник із приватним станом"),
      starter: `function createCounter({ start = 0, step = 1 } = {}) {
  return {
    value: start,
    inc() {},
    dec() {},
    reset() {},
  };
}

const a = createCounter();
const b = createCounter({ start: 10, step: 5 });
console.log(a.inc(), a.inc(), a.dec());
console.log(b.inc(), b.value);
try {
  a.value = 1000;
} catch (e) {
  console.log(e.name);
}
console.log(a.value);
b.reset();
console.log(b.value);
const { inc } = a;
console.log(inc());
`,
      solution: `function createCounter({ start = 0, step = 1 } = {}) {
  let value = start;
  return {
    get value() {
      return value;
    },
    inc: () => (value += step),
    dec: () => (value -= step),
    reset: () => (value = start),
  };
}

const a = createCounter();
const b = createCounter({ start: 10, step: 5 });
console.log(a.inc(), a.inc(), a.dec());
console.log(b.inc(), b.value);
try {
  a.value = 1000;
} catch (e) {
  console.log(e.name);
}
console.log(a.value);
b.reset();
console.log(b.value);
const { inc } = a;
console.log(inc());
`,
      expectedOutput: "1 2 1\n15 15\nTypeError\n1\n10\n2\n",
    }),
    jsPractice({
      slug: "once-memoize",
      title: L("Practice: once and memoize", "Практика: once і memoize"),
      starter: `function once(fn) {
  return fn;
}

function memoize(fn) {
  return fn;
}

const init = once((name) => {
  console.log("init", name);
  return name.length;
});
console.log(init("first"), init("second"));

let calls = 0;
const add = memoize((a, b) => {
  calls++;
  return a + b;
});
console.log(add(1, 2), add(1, 2), add(2, 1), calls);

let empty = 0;
const nothing = memoize(() => {
  empty++;
});
nothing();
nothing();
console.log(empty);
`,
      solution: `function once(fn) {
  let called = false;
  let result;
  return (...args) => {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  };
}

function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, fn(...args));
    return cache.get(key);
  };
}

const init = once((name) => {
  console.log("init", name);
  return name.length;
});
console.log(init("first"), init("second"));

let calls = 0;
const add = memoize((a, b) => {
  calls++;
  return a + b;
});
console.log(add(1, 2), add(1, 2), add(2, 1), calls);

let empty = 0;
const nothing = memoize(() => {
  empty++;
});
nothing();
nothing();
console.log(empty);
`,
      expectedOutput: "init first\n5 5\n3 3 3 2\n1\n",
    }),
    jsPractice({
      slug: "curried-sum",
      title: L("Practice: Infinite sum", "Практика: Нескінченна сума"),
      starter: `function sum(a) {
  return (b) => a + b;
}

console.log(sum(1)(2)(3) + 0);
console.log(\`\${sum(5)(-1)(2)}\`);
const base = sum(10);
console.log(Number(base(1)), Number(base(2)), Number(base));
`,
      solution: `function sum(a) {
  const next = (b) => sum(a + b);
  next[Symbol.toPrimitive] = () => a;
  return next;
}

console.log(sum(1)(2)(3) + 0);
console.log(\`\${sum(5)(-1)(2)}\`);
const base = sum(10);
console.log(Number(base(1)), Number(base(2)), Number(base));
`,
      expectedOutput: "6\n6\n11 12 10\n",
    }),
    quiz("closures-quiz", L("Quiz: Scope and closures", "Квіз: Область видимості та замикання"), [
      q(
        "lexical",
        L("What does this print?\n\n```js\nconst x = \"outer\";\nfunction show() { console.log(x); }\nfunction run() {\n  const x = \"inner\";\n  show();\n}\nrun();\n```", "Що це надрукує?\n\n```js\nconst x = \"outer\";\nfunction show() { console.log(x); }\nfunction run() {\n  const x = \"inner\";\n  show();\n}\nrun();\n```"),
        [
          L("A ReferenceError", "ReferenceError"),
          L("`undefined`", "`undefined`"),
          L("`outer`: scope depends on where the function is written", "`outer`: область залежить від місця написання функції"),
          L("`inner`: scope depends on where the function is called", "`inner`: область залежить від місця виклику функції"),
        ],
        "c",
      ),
      q(
        "loop-var",
        L("What does this print?\n\n```js\nfor (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}\n```", "Що це надрукує?\n\n```js\nfor (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}\n```"),
        [
          L("`2 2 2`", "`2 2 2`"),
          L("`3 3 3`", "`3 3 3`"),
          L("`undefined` three times", "`undefined` тричі"),
          L("`0 1 2`", "`0 1 2`"),
        ],
        "b",
      ),
      q(
        "tdz",
        L("What does this print?\n\n```js\nlet a = 1;\n{\n  console.log(a);\n  let a = 2;\n}\n```", "Що це надрукує?\n\n```js\nlet a = 1;\n{\n  console.log(a);\n  let a = 2;\n}\n```"),
        [
          L("An error", "Помилку"),
          L("`2`", "`2`"),
          L("`1`", "`1`"),
          L("`undefined`", "`undefined`"),
        ],
        "a",
        L("It throws a ReferenceError", "Кине ReferenceError"),
      ),
      q(
        "live",
        L("What does this print?\n\n```js\nlet n = 1;\nconst f = () => n;\nn = 5;\nconsole.log(f());\n```", "Що це надрукує?\n\n```js\nlet n = 1;\nconst f = () => n;\nn = 5;\nconsole.log(f());\n```"),
        [
          L("`5`", "`5`"),
          L("A ReferenceError", "ReferenceError"),
          L("`undefined`", "`undefined`"),
          L("`1`", "`1`"),
        ],
        "a",
      ),
      q(
        "separate",
        L("What does this print?\n\n```js\nconst make = () => { let n = 0; return () => n++; };\nconst p = make(), q = make();\np(); p();\nconsole.log(p(), q());\n```", "Що це надрукує?\n\n```js\nconst make = () => { let n = 0; return () => n++; };\nconst p = make(), q = make();\np(); p();\nconsole.log(p(), q());\n```"),
        [
          L("`3 0`", "`3 0`"),
          L("`3 1`", "`3 1`"),
          L("`2 0`", "`2 0`"),
          L("`2 3`", "`2 3`"),
        ],
        "c",
      ),
      q(
        "hoist-fn",
        L("What does this print?\n\n```js\nconsole.log(typeof f, typeof g);\nfunction f() {}\nvar g = function () {};\n```", "Що це надрукує?\n\n```js\nconsole.log(typeof f, typeof g);\nfunction f() {}\nvar g = function () {};\n```"),
        [
          L("`function undefined`", "`function undefined`"),
          L("A ReferenceError", "ReferenceError"),
          L("`undefined undefined`", "`undefined undefined`"),
          L("`function function`", "`function function`"),
        ],
        "a",
      ),
      q(
        "leak",
        L("Which of these can keep a large object in memory through a closure?", "Що з цього може через замикання тримати в пам'яті великий об'єкт?"),
        [
          L("A block `{ }` with `const`", "Блок `{ }` із `const`"),
          L("A `setInterval` that is never cleared", "`setInterval`, який ніколи не зупиняють"),
          L("A local variable of a finished function that nothing refers to", "Локальна змінна завершеної функції, на яку ніщо не посилається"),
          L("An event listener that is never removed", "Обробник події, який ніколи не знімають"),
        ],
        ["b","d"],
      ),
      q(
        "iife",
        L("Why is the function in `(function () { ... })()` wrapped in parentheses?", "Навіщо функцію в `(function () { ... })()` беруть у дужки?"),
        [
          L("To run it asynchronously", "Щоб виконати її асинхронно"),
          L("It is only a style", "Це лише стиль"),
          L("To make its variables global", "Щоб її змінні стали глобальними"),
          L("To make it an expression", "Щоб вона стала виразом"),
        ],
        "d",
        L("To make it an expression: a declaration can't be called on the spot", "Щоб вона стала виразом: оголошення не можна викликати на місці"),
      ),
    ]),
    quiz("function-objects-quiz", L("Quiz: Functions as objects", "Квіз: Функція як об'єкт"), [
      q(
        "fn-length",
        L("What does this print?\n\n```js\nconsole.log(((a, b = 1, c) => {}).length);\n```", "Що це надрукує?\n\n```js\nconsole.log(((a, b = 1, c) => {}).length);\n```"),
        [
          L("`3`", "`3`"),
          L("`2`", "`2`"),
          L("`1`", "`1`"),
          L("`0`", "`0`"),
        ],
        "c",
        L("Parameters are counted up to the first one with a default value", "Параметри рахуються до першого зі значенням за замовчуванням"),
      ),
      q(
        "fn-property",
        L("What does this print?\n\n```js\nfunction f() {\n  let calls = 5;\n  f.calls = 1;\n  return calls;\n}\nconsole.log(f(), f.calls);\n```", "Що це надрукує?\n\n```js\nfunction f() {\n  let calls = 5;\n  f.calls = 1;\n  return calls;\n}\nconsole.log(f(), f.calls);\n```"),
        [
          L("`1 1`", "`1 1`"),
          L("`5 1`", "`5 1`"),
          L("`5 5`", "`5 5`"),
          L("`5 undefined`", "`5 undefined`"),
        ],
        "b",
        L("A property of a function and its local variable are different things", "Властивість функції та її локальна змінна — різні речі"),
      ),
      q(
        "nfe-why",
        L("Why give an inner name to a function expression that calls itself?", "Навіщо внутрішнє ім'я функціональному виразу, що викликає сам себе?"),
        [
          L("It makes recursion faster", "Рекурсія стає швидшою"),
          L("It hoists the function", "Функція «спливає»"),
          L("It keeps `this`", "Зберігається `this`"),
          L("It survives reassignment of the variable", "Воно переживе зміну змінної"),
        ],
        "d",
        L("The outer variable may be overwritten; the inner name always points to the function itself", "Зовнішню змінну можуть переписати, а внутрішнє ім'я завжди вказує на саму функцію"),
      ),
    ]),
  ],
};

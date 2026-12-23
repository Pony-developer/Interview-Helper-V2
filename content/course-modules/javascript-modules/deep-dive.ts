import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const deepDiveModule: ModuleDef = {
  slug: "deep-dive",
  title: L("JavaScript under the hood", "JavaScript під капотом"),
  slides: [
    lecture("deep-coercion", L("Coercion, step by step", "Приведення типів крок за кроком")),
    lecture("deep-engine", L("Execution contexts and the engine", "Контексти виконання та рушій")),
    lecture("deep-async", L("Promises under the hood", "Проміси під капотом")),
    jsPractice({
      slug: "loose-equal",
      title: L("Practice: Write your own ==", "Практика: Власний =="),
      starter: `function looseEqual(a, b) {
  return a === b;
}

const values = [0, 1, 2, NaN, "", "0", "1", "a", true, false, null, undefined, [], [0], [1, 2], {}];
let mistakes = 0;
let checked = 0;
for (const a of values) {
  for (const b of values) {
    checked++;
    if (looseEqual(a, b) !== (a == b)) mistakes++;
  }
}
console.log(checked, "pairs,", mistakes, "mistakes");
console.log(looseEqual([], ![]), looseEqual("2", true), looseEqual({ valueOf: () => 42 }, "42"));
`,
      solution: `function toPrimitive(obj) {
  const value = obj.valueOf();
  return isObject(value) ? obj.toString() : value;
}

function isObject(v) {
  return (typeof v === "object" && v !== null) || typeof v === "function";
}

function looseEqual(a, b) {
  if (isObject(a) && isObject(b)) return a === b;
  if (typeof a === typeof b && a !== null && b !== null) return a === b;
  const emptyA = a === null || a === undefined;
  const emptyB = b === null || b === undefined;
  if (emptyA || emptyB) return emptyA && emptyB;
  if (typeof a === "number" && typeof b === "string") return a === Number(b);
  if (typeof a === "string" && typeof b === "number") return Number(a) === b;
  if (typeof a === "boolean") return looseEqual(Number(a), b);
  if (typeof b === "boolean") return looseEqual(a, Number(b));
  if (isObject(a)) return looseEqual(toPrimitive(a), b);
  if (isObject(b)) return looseEqual(a, toPrimitive(b));
  return false;
}

const values = [0, 1, 2, NaN, "", "0", "1", "a", true, false, null, undefined, [], [0], [1, 2], {}];
let mistakes = 0;
let checked = 0;
for (const a of values) {
  for (const b of values) {
    checked++;
    if (looseEqual(a, b) !== (a == b)) mistakes++;
  }
}
console.log(checked, "pairs,", mistakes, "mistakes");
console.log(looseEqual([], ![]), looseEqual("2", true), looseEqual({ valueOf: () => 42 }, "42"));
`,
      expectedOutput: "256 pairs, 0 mistakes\ntrue false true\n",
    }),
    jsPractice({
      slug: "own-promise",
      title: L("Practice: Write your own Promise", "Практика: Власний Promise"),
      starter: `class MyPromise {
  constructor(executor) {}

  then(onOk, onFail) {
    return this;
  }

  catch(onFail) {
    return this.then(undefined, onFail);
  }

  static resolve(value) {
    return new MyPromise((resolve) => resolve(value));
  }
}

new MyPromise((resolve, reject) => {
  console.log("executor");
  setTimeout(() => resolve(1), 5);
  setTimeout(() => reject(new Error("late")), 6);
})
  .then((v) => v + 1)
  .then()
  .then((v) => new MyPromise((r) => setTimeout(r, 5, v * 10)))
  .then((v) => {
    console.log("value", v);
    throw new Error("oops");
  })
  .then(() => console.log("must not run"))
  .catch((e) => {
    console.log("caught", e.message);
    return "recovered";
  })
  .then((v) => console.log(v));

new MyPromise(() => {
  throw new TypeError("inside");
}).catch((e) => console.log(e.name));

const p = MyPromise.resolve("x");
p.then((v) => console.log("first", v));
p.then((v) => console.log("second", v));
console.log("sync end");
`,
      solution: `class MyPromise {
  #state = "pending";
  #value;
  #callbacks = [];

  constructor(executor) {
    let called = false;
    const once = (fn) => (x) => {
      if (called) return;
      called = true;
      fn(x);
    };
    try {
      executor(once((v) => this.#resolve(v)), once((e) => this.#settle("rejected", e)));
    } catch (error) {
      once((e) => this.#settle("rejected", e))(error);
    }
  }

  #resolve(value) {
    if (value !== null && (typeof value === "object" || typeof value === "function")) {
      let called = false;
      try {
        const then = value.then;
        if (typeof then === "function") {
          then.call(
            value,
            (v) => {
              if (!called) this.#resolve(v);
              called = true;
            },
            (e) => {
              if (!called) this.#settle("rejected", e);
              called = true;
            },
          );
          return;
        }
      } catch (error) {
        if (!called) this.#settle("rejected", error);
        called = true;
        return;
      }
    }
    this.#settle("fulfilled", value);
  }

  #settle(state, value) {
    if (this.#state !== "pending") return;
    this.#state = state;
    this.#value = value;
    for (const run of this.#callbacks) run();
    this.#callbacks = [];
  }

  then(onOk, onFail) {
    return new MyPromise((resolve, reject) => {
      const run = () =>
        queueMicrotask(() => {
          const handler = this.#state === "fulfilled" ? onOk : onFail;
          if (typeof handler !== "function") {
            if (this.#state === "fulfilled") resolve(this.#value);
            else reject(this.#value);
            return;
          }
          try {
            resolve(handler(this.#value));
          } catch (error) {
            reject(error);
          }
        });
      if (this.#state === "pending") this.#callbacks.push(run);
      else run();
    });
  }

  catch(onFail) {
    return this.then(undefined, onFail);
  }

  static resolve(value) {
    return new MyPromise((resolve) => resolve(value));
  }
}

new MyPromise((resolve, reject) => {
  console.log("executor");
  setTimeout(() => resolve(1), 5);
  setTimeout(() => reject(new Error("late")), 6);
})
  .then((v) => v + 1)
  .then()
  .then((v) => new MyPromise((r) => setTimeout(r, 5, v * 10)))
  .then((v) => {
    console.log("value", v);
    throw new Error("oops");
  })
  .then(() => console.log("must not run"))
  .catch((e) => {
    console.log("caught", e.message);
    return "recovered";
  })
  .then((v) => console.log(v));

new MyPromise(() => {
  throw new TypeError("inside");
}).catch((e) => console.log(e.name));

const p = MyPromise.resolve("x");
p.then((v) => console.log("first", v));
p.then((v) => console.log("second", v));
console.log("sync end");
`,
      expectedOutput: "executor\nsync end\nTypeError\nfirst x\nsecond x\nvalue 20\ncaught oops\nrecovered\n",
    }),
    quiz("deep-quiz", L("Quiz: JavaScript under the hood", "Квіз: JavaScript під капотом"), [
      q(
        "empty-array",
        L("Why is `[] == ![]` true?", "Чому `[] == ![]` істинне?"),
        [
          L("Arrays are compared by contents", "Масиви порівнюються за вмістом"),
          L("An empty array is falsy", "Порожній масив хибний"),
          L("It is an engine bug", "Це баг рушія"),
          L("Both sides become the number `0`", "Обидві частини стають числом `0`"),
        ],
        "d",
        L("The right side is `false`, and then both sides become the number `0`", "Права частина — `false`, а далі обидві стають числом `0`"),
      ),
      q(
        "null-ge",
        L("`null == 0` and `null >= 0` give:", "`null == 0` і `null >= 0` дають:"),
        [
          L("`false` and `true`", "`false` і `true`"),
          L("`true` and `false`", "`true` і `false`"),
          L("`false` and `false`", "`false` і `false`"),
          L("`true` and `true`", "`true` і `true`"),
        ],
        "a",
      ),
      q(
        "str-true",
        L("What is `\"2\" == true`?", "Чому дорівнює `\"2\" == true`?"),
        [
          L("A TypeError", "TypeError"),
          L("`undefined`", "`undefined`"),
          L("`false`", "`false`"),
          L("`true`", "`true`"),
        ],
        "c",
      ),
      q(
        "hidden",
        L("Why may `{ x: 1, y: 2 }` and `{ y: 2, x: 1 }` be slower to process in one function?", "Чому `{ x: 1, y: 2 }` і `{ y: 2, x: 1 }` в одній функції можуть оброблятися повільніше?"),
        [
          L("The second one uses more memory", "Другий займає більше пам'яті"),
          L("They have different hidden classes", "У них різні приховані класи"),
          L("The keys are sorted every time", "Ключі щоразу сортуються"),
          L("The order of keys is an error", "Порядок ключів помилковий"),
        ],
        "b",
      ),
      q(
        "deopt",
        L("What is deoptimisation?", "Що таке деоптимізація?"),
        [
          L("An error in the syntax", "Синтаксична помилка"),
          L("Dropping fast code", "Скидання швидкого коду"),
          L("Removing comments", "Вилучення коментарів"),
          L("Clearing the memory", "Очищення пам'яті"),
        ],
        "b",
        L("The engine drops fast machine code because its guess about types was wrong", "Рушій відмовляється від швидкого коду, бо його припущення про типи хибне"),
      ),
      q(
        "thenable",
        L("What does `await { then(r) { r(5); } }` give?", "Що дасть `await { then(r) { r(5); } }`?"),
        [
          L("The object itself", "Сам об'єкт"),
          L("`undefined`", "`undefined`"),
          L("A TypeError", "TypeError"),
          L("`5`", "`5`"),
        ],
        "d",
      ),
      q(
        "context",
        L("What explains hoisting?", "Чим пояснюється підняття (hoisting)?"),
        [
          L("Functions are asynchronous", "Функції асинхронні"),
          L("The engine physically moves lines up", "Рушій фізично переміщує рядки вгору"),
          L("Declarations are registered first", "Оголошення реєструються першими"),
          L("The code runs twice", "Код виконується двічі"),
        ],
        "c",
        L("Declarations are registered when the context is created, before any line runs", "Оголошення реєструються під час створення контексту, перед виконанням рядків"),
      ),
      q(
        "banana",
        L("What does `\"b\" + \"a\" + +\"a\" + \"a\"` print?", "Що надрукує `\"b\" + \"a\" + +\"a\" + \"a\"`?"),
        [
          L("`baNaNa`", "`baNaNa`"),
          L("`baaa`", "`baaa`"),
          L("A SyntaxError", "SyntaxError"),
          L("`banana`", "`banana`"),
        ],
        "a",
      ),
    ]),
  ],
};

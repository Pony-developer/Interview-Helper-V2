import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const functionalJsModule: ModuleDef = {
  slug: "functional-js",
  title: L("Functional JavaScript", "Функціональний JavaScript"),
  slides: [
    lecture("pure-functions", L("Pure functions and immutability", "Чисті функції та незмінність")),
    lecture("currying-composition", L("Currying and composition", "Каррування та композиція")),
    jsPractice({
      slug: "curry",
      title: L("Practice: A universal curry", "Практика: Універсальний curry"),
      starter: `function curry(fn) {
  return fn;
}

const volume = curry((a, b, c) => \`\${a}x\${b}x\${c}\`);
try {
  console.log(volume(1)(2)(3));
  console.log(volume(1, 2)(3), volume(1)(2, 3), volume(1, 2, 3));
  const two = volume(2);
  console.log(two(5)(5), two(6)(6));
  const box = { unit: "cm", show: curry(function (a, b) { return a + b + this.unit; }) };
  console.log(box.show(1, 2));
} catch (e) {
  console.log(e.name);
}
`,
      solution: `function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn.apply(this, args);
    return (...more) => curried.apply(this, [...args, ...more]);
  };
}

const volume = curry((a, b, c) => \`\${a}x\${b}x\${c}\`);
try {
  console.log(volume(1)(2)(3));
  console.log(volume(1, 2)(3), volume(1)(2, 3), volume(1, 2, 3));
  const two = volume(2);
  console.log(two(5)(5), two(6)(6));
  const box = { unit: "cm", show: curry(function (a, b) { return a + b + this.unit; }) };
  console.log(box.show(1, 2));
} catch (e) {
  console.log(e.name);
}
`,
      expectedOutput: "1x2x3\n1x2x3 1x2x3 1x2x3\n2x5x5 2x6x6\n3cm\n",
    }),
    jsPractice({
      slug: "todo-reducer",
      title: L("Practice: A reducer without mutations", "Практика: Редюсер без мутацій"),
      starter: `function reducer(state, action) {
  if (action.type === "add") state.push({ id: 1, text: action.text, done: false });
  return state;
}

const s0 = Object.freeze([]);
try {
  const s1 = reducer(s0, { type: "add", text: "Learn closures" });
  const s2 = reducer(s1, { type: "add", text: "Learn promises" });
  const s3 = reducer(s2, { type: "toggle", id: 1 });
  console.log(s3);
  console.log(s0.length, s1.length, s2[0].done, s3[1] === s2[1]);
  console.log(reducer(s3, { type: "toggle", id: 99 }) === s3, reducer(s3, { type: "?" }) === s3);
  console.log(reducer(s3, { type: "remove", id: 2 }).map((t) => t.id));
  console.log(reducer(s3, { type: "clearDone" }).map((t) => t.text));
} catch (e) {
  console.log(e.message);
}
`,
      solution: `function reducer(state, action) {
  switch (action.type) {
    case "add": {
      const id = state.reduce((max, t) => Math.max(max, t.id), 0) + 1;
      return [...state, { id, text: action.text, done: false }];
    }
    case "toggle":
      if (!state.some((t) => t.id === action.id)) return state;
      return state.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case "remove":
      if (!state.some((t) => t.id === action.id)) return state;
      return state.filter((t) => t.id !== action.id);
    case "clearDone":
      return state.filter((t) => !t.done);
    default:
      return state;
  }
}

const s0 = Object.freeze([]);
try {
  const s1 = reducer(s0, { type: "add", text: "Learn closures" });
  const s2 = reducer(s1, { type: "add", text: "Learn promises" });
  const s3 = reducer(s2, { type: "toggle", id: 1 });
  console.log(s3);
  console.log(s0.length, s1.length, s2[0].done, s3[1] === s2[1]);
  console.log(reducer(s3, { type: "toggle", id: 99 }) === s3, reducer(s3, { type: "?" }) === s3);
  console.log(reducer(s3, { type: "remove", id: 2 }).map((t) => t.id));
  console.log(reducer(s3, { type: "clearDone" }).map((t) => t.text));
} catch (e) {
  console.log(e.message);
}
`,
      expectedOutput: "[\n  { id: 1, text: 'Learn closures', done: true },\n  { id: 2, text: 'Learn promises', done: false }\n]\n0 1 false true\ntrue true\n[ 1 ]\n[ 'Learn promises' ]\n",
    }),
    quiz("functional-quiz", L("Quiz: Functional JavaScript", "Квіз: Функціональний JavaScript"), [
      q(
        "pure",
        L("Which functions are pure?", "Які функції чисті?"),
        [
          L("`(list) => { list.push(1); return list; }`", "`(list) => { list.push(1); return list; }`"),
          L("`() => Math.random()`", "`() => Math.random()`"),
          L("`(s) => s.trim().toUpperCase()`", "`(s) => s.trim().toUpperCase()`"),
          L("`(a, b) => a * b`", "`(a, b) => a * b`"),
        ],
        ["c","d"],
      ),
      q(
        "why-immut",
        L("Why does React like immutable data?", "Чому React любить незмінні дані?"),
        [
          L("It is required by JSON", "Цього вимагає JSON"),
          L("A quick `===` detects a change", "Зміну видно через швидке `===`"),
          L("Mutable objects can't be displayed", "Змінювані об'єкти не можна показати"),
          L("Immutable objects take no memory", "Незмінні об'єкти не займають пам'яті"),
        ],
        "b",
        L("A change is detected by a quick `===` comparison of references", "Зміну видно за швидким порівнянням посилань `===`"),
      ),
      q(
        "curry",
        L("What is currying?", "Що таке каррування?"),
        [
          L("Joining two functions into one", "Об'єднання двох функцій в одну"),
          L("Turning `f(a, b, c)` into `f(a)(b)(c)`", "Перетворення `f(a, b, c)` на `f(a)(b)(c)`"),
          L("Caching results of a function", "Кешування результатів функції"),
          L("Calling a function inside itself", "Виклик функції всередині себе"),
        ],
        "b",
      ),
      q(
        "pipe",
        L("What does this print?\n\n```js\nconst pipe = (...f) => (x) => f.reduce((a, fn) => fn(a), x);\nconsole.log(pipe((x) => x + 1, (x) => x * 2)(3));\n```", "Що це надрукує?\n\n```js\nconst pipe = (...f) => (x) => f.reduce((a, fn) => fn(a), x);\nconsole.log(pipe((x) => x + 1, (x) => x * 2)(3));\n```"),
        [
          L("`8`", "`8`"),
          L("`7`", "`7`"),
          L("`6`", "`6`"),
          L("`4`", "`4`"),
        ],
        "a",
      ),
      q(
        "update-array",
        L("Which line updates one element without mutating anything?", "Який рядок оновлює один елемент без мутацій?"),
        [
          L("`items.forEach((i) => { if (i.id === 2) i.done = true; })`", "`items.forEach((i) => { if (i.id === 2) i.done = true; })`"),
          L("`items.find((i) => i.id === 2).done = true`", "`items.find((i) => i.id === 2).done = true`"),
          L("`items.map((i) => (i.id === 2 ? { ...i, done: true } : i))`", "`items.map((i) => (i.id === 2 ? { ...i, done: true } : i))`"),
          L("`items.splice(1, 1, { id: 2, done: true })`", "`items.splice(1, 1, { id: 2, done: true })`"),
        ],
        "c",
      ),
      q(
        "fn-length",
        L("What is `((a, b = 1, ...c) => {}).length`?", "Чому дорівнює `((a, b = 1, ...c) => {}).length`?"),
        [
          L("`2`", "`2`"),
          L("`0`", "`0`"),
          L("`1`", "`1`"),
          L("`3`", "`3`"),
        ],
        "c",
      ),
    ]),
  ],
};

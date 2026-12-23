import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const functionsModule: ModuleDef = {
  slug: "functions",
  title: L("Functions", "Функції"),
  slides: [
    lecture("function-basics", L("Declaring and calling functions", "Оголошення та виклик функцій")),
    lecture("callbacks-hof", L("Callbacks and higher-order functions", "Колбеки та функції вищого порядку")),
    lecture("recursion", L("Recursion", "Рекурсія")),
    jsPractice({
      slug: "compose-pipeline",
      title: L("Practice: Pipeline of functions", "Практика: Конвеєр функцій"),
      starter: `function pipe(...fns) {
  return (value) => value;
}

const trim = (s) => s.trim();
const lower = (s) => s.toLowerCase();
const dashes = (s) => s.replaceAll(" ", "-");

const slugify = pipe(trim, lower, dashes);
console.log(slugify("  Hello Big World "));
console.log(pipe((n) => n + 1, (n) => n * 10)(4));
console.log(pipe()("same"));
`,
      solution: `function pipe(...fns) {
  return (value) => {
    let result = value;
    for (const fn of fns) result = fn(result);
    return result;
  };
}

const trim = (s) => s.trim();
const lower = (s) => s.toLowerCase();
const dashes = (s) => s.replaceAll(" ", "-");

const slugify = pipe(trim, lower, dashes);
console.log(slugify("  Hello Big World "));
console.log(pipe((n) => n + 1, (n) => n * 10)(4));
console.log(pipe()("same"));
`,
      expectedOutput: "hello-big-world\n50\nsame\n",
    }),
    jsPractice({
      slug: "nested-sum",
      title: L("Practice: Sum of nested arrays", "Практика: Сума вкладених масивів"),
      starter: `function deepSum(list) {
  return 0;
}

function maxDepth(list) {
  return 1;
}

console.log(deepSum([1, [2, [3, 4], 5], [[6]]]));
console.log(deepSum([]), deepSum([[], [[]]]));
console.log(maxDepth([1, 2]), maxDepth([1, [2, [3]]]), maxDepth([]));
`,
      solution: `function deepSum(list) {
  let sum = 0;
  for (const item of list) {
    sum += Array.isArray(item) ? deepSum(item) : item;
  }
  return sum;
}

function maxDepth(list) {
  let deepest = 0;
  for (const item of list) {
    if (Array.isArray(item)) deepest = Math.max(deepest, maxDepth(item));
  }
  return deepest + 1;
}

console.log(deepSum([1, [2, [3, 4], 5], [[6]]]));
console.log(deepSum([]), deepSum([[], [[]]]));
console.log(maxDepth([1, 2]), maxDepth([1, [2, [3]]]), maxDepth([]));
`,
      expectedOutput: "21\n0 0\n1 3 1\n",
    }),
    quiz("functions-quiz", L("Quiz: Functions", "Квіз: Функції"), [
      q(
        "hoisting-kinds",
        L("Which function can be called above the line where it is written?", "Яку функцію можна викликати вище за рядок, де її написано?"),
        [
          L("`const f = function () {}`", "`const f = function () {}`"),
          L("`function f() {}`", "`function f() {}`"),
          L("`const f = () => {}`", "`const f = () => {}`"),
          L("`let f = function g() {}`", "`let f = function g() {}`"),
        ],
        "b",
      ),
      q(
        "default-null",
        L("What does this print?\n\n```js\nfunction f(x = 10) { return x; }\nconsole.log(f(undefined), f(null), f(0));\n```", "Що це надрукує?\n\n```js\nfunction f(x = 10) { return x; }\nconsole.log(f(undefined), f(null), f(0));\n```"),
        [
          L("`10 null 0`", "`10 null 0`"),
          L("`10 10 0`", "`10 10 0`"),
          L("`undefined null 0`", "`undefined null 0`"),
          L("`10 10 10`", "`10 10 10`"),
        ],
        "a",
      ),
      q(
        "map-parseint",
        L("What is the result of `[\"1\", \"2\", \"3\"].map(parseInt)`?", "Який результат `[\"1\", \"2\", \"3\"].map(parseInt)`?"),
        [
          L("`[\"1\", \"2\", \"3\"]`", "`[\"1\", \"2\", \"3\"]`"),
          L("`[1, NaN, NaN]`", "`[1, NaN, NaN]`"),
          L("`[NaN, NaN, NaN]`", "`[NaN, NaN, NaN]`"),
          L("`[1, 2, 3]`", "`[1, 2, 3]`"),
        ],
        "b",
      ),
      q(
        "arrow-object",
        L("What does `(() => { a: 1 })()` return?", "Що поверне `(() => { a: 1 })()`?"),
        [
          L("`1`", "`1`"),
          L("`undefined`", "`undefined`"),
          L("`{ a: 1 }`", "`{ a: 1 }`"),
          L("A SyntaxError", "SyntaxError"),
        ],
        "b",
        L("`undefined`: the braces are a function body and `a:` is a label", "`undefined`: дужки — це тіло функції, а `a:` — мітка"),
      ),
      q(
        "default-fresh",
        L("What does this print?\n\n```js\nfunction add(item, list = []) {\n  list.push(item);\n  return list.length;\n}\nadd(\"a\");\nconsole.log(add(\"b\"));\n```", "Що це надрукує?\n\n```js\nfunction add(item, list = []) {\n  list.push(item);\n  return list.length;\n}\nadd(\"a\");\nconsole.log(add(\"b\"));\n```"),
        [
          L("`0`", "`0`"),
          L("`undefined`", "`undefined`"),
          L("`2`", "`2`"),
          L("`1`", "`1`"),
        ],
        "d",
      ),
      q(
        "rest",
        L("What is true about rest parameters?", "Що правда про залишкові параметри?"),
        [
          L("They include all arguments, even named ones", "Вони містять усі аргументи, навіть іменовані"),
          L("They collect arguments into a real array", "Вони збирають аргументи у справжній масив"),
          L("They must be the last parameter", "Вони мають бути останнім параметром"),
          L("They work only in arrow functions", "Вони працюють лише у стрілкових функціях"),
        ],
        ["b","c"],
      ),
      q(
        "base-case",
        L("What happens if a recursive function has no base case?", "Що станеться, якщо в рекурсивної функції немає базового випадку?"),
        [
          L("The engine turns it into a loop", "Рушій перетворить її на цикл"),
          L("It returns `undefined`", "Вона поверне `undefined`"),
          L("The page freezes forever without an error", "Сторінка зависне назавжди без помилки"),
          L("`RangeError`: the call stack overflows", "`RangeError`: стек викликів переповниться"),
        ],
        "d",
      ),
      q(
        "pass-fn",
        L("What is wrong with `button.addEventListener(\"click\", save())`?", "Що не так із `button.addEventListener(\"click\", save())`?"),
        [
          L("Nothing, it is correct", "Нічого, усе правильно"),
          L("The event name must be `onclick`", "Подія має зватися `onclick`"),
          L("`save` needs to be an arrow function", "`save` має бути стрілковою функцією"),
          L("`save` runs immediately", "`save` виконається одразу"),
        ],
        "d",
        L("`save` runs immediately, and its result is registered instead of the function", "`save` виконається одразу, а обробником стане її результат, а не функція"),
      ),
    ]),
  ],
};

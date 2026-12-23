import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const gettingStartedModule: ModuleDef = {
  slug: "getting-started",
  title: L("Getting started", "Початок роботи"),
  slides: [
    lecture("what-is-javascript", L("What JavaScript is", "Що таке JavaScript")),
    lecture("first-code", L("Your first code and the console", "Перший код і консоль")),
    lecture("variables", L("Variables: let, const and var", "Змінні: let, const і var")),
    jsPractice({
      slug: "receipt",
      title: L("Practice: Print a receipt", "Практика: Надрукуйте чек"),
      starter: `const coffeePrice = 45;
const croissantPrice = 60;

// Calculate the subtotal, the tip and the total, then print them

console.log("Subtotal:", 0);
`,
      solution: `const coffeePrice = 45;
const croissantPrice = 60;
const coffees = 2;
const croissants = 3;

const subtotal = coffeePrice * coffees + croissantPrice * croissants;
const tip = subtotal * 0.1;
const total = subtotal + tip;

console.log("Subtotal:", subtotal);
console.log("Tip:", tip);
console.log("Total:", total);
`,
      expectedOutput: "Subtotal: 270\nTip: 27\nTotal: 297\n",
    }),
    jsPractice({
      slug: "swap-fix",
      title: L("Practice: Fix the variables", "Практика: Виправте змінні"),
      starter: `const left = "Ann";
const right = "Bohdan";
left = right;
right = left;
console.log(left, right);

visits = 1;
visits = visits + 1;
console.log("visits:", visits);

if (visits > 1) {
  let status = "returning";
}
console.log("status:", status);
`,
      solution: `let left = "Ann";
let right = "Bohdan";
[left, right] = [right, left];
console.log(left, right);

let visits = 1;
visits = visits + 1;
console.log("visits:", visits);

let status = "new";
if (visits > 1) {
  status = "returning";
}
console.log("status:", status);
`,
      expectedOutput: "Bohdan Ann\nvisits: 2\nstatus: returning\n",
    }),
    quiz("getting-started-quiz", L("Quiz: Getting started", "Квіз: Початок роботи"), [
      q(
        "host",
        L("Which of these is provided by the host environment and is not part of the ECMAScript language?", "Що з цього надає середовище виконання, а не сама мова ECMAScript?"),
        [
          L("`document`", "`document`"),
          L("`Array.prototype.map`", "`Array.prototype.map`"),
          L("`Map`", "`Map`"),
          L("`Promise`", "`Promise`"),
        ],
        "a",
      ),
      q(
        "const-array",
        L("What does this code print?\n\n```js\nconst list = [1];\nlist.push(2);\nconsole.log(list.length);\n```", "Що надрукує цей код?\n\n```js\nconst list = [1];\nlist.push(2);\nconsole.log(list.length);\n```"),
        [
          L("`2`", "`2`"),
          L("`undefined`", "`undefined`"),
          L("`1`", "`1`"),
          L("A TypeError, because `list` is a constant", "TypeError, бо `list` — константа"),
        ],
        "a",
      ),
      q(
        "asi",
        L("What does the call `f()` return?\n\n```js\nfunction f() {\n  return\n  42;\n}\n```", "Що поверне виклик `f()`?\n\n```js\nfunction f() {\n  return\n  42;\n}\n```"),
        [
          L("`null`", "`null`"),
          L("`undefined`", "`undefined`"),
          L("`42`", "`42`"),
          L("A SyntaxError", "SyntaxError"),
        ],
        "b",
      ),
      q(
        "var-block",
        L("Which statements about `var` are true?", "Які твердження про `var` правильні?"),
        [
          L("Declaring it twice throws a SyntaxError", "Повторне оголошення кидає SyntaxError"),
          L("It can't be reassigned", "Її не можна переприсвоїти"),
          L("Reading it before the declaration gives `undefined`", "Читання до оголошення дає `undefined`"),
          L("It is visible in the whole function, even outside the block where it is declared", "Вона видима в усій функції, навіть поза блоком, де оголошена"),
        ],
        ["c","d"],
      ),
      q(
        "syntax-error",
        L("A file has a syntax error on its last line. What happens when it runs?", "У файлі синтаксична помилка в останньому рядку. Що станеться під час запуску?"),
        [
          L("Nothing runs", "Нічого не виконається"),
          L("The engine skips the bad line", "Рушій пропустить хибний рядок"),
          L("Every line before the error runs", "Виконаються всі рядки до помилки"),
          L("The browser fixes the error automatically", "Браузер виправить помилку сам"),
        ],
        "a",
        L("Nothing runs: the engine parses the whole file before executing it", "Нічого не виконається: рушій розбирає весь файл перед виконанням"),
      ),
      q(
        "strict",
        L("Which code always runs in strict mode?", "Який код завжди виконується у строгому режимі?"),
        [
          L("A function that starts with `\"use strict\"`", "Функція, що починається з `\"use strict\"`"),
          L("The body of a class", "Тіло класу"),
          L("An ES module", "ES-модуль"),
          L("Every arrow function", "Кожна стрілкова функція"),
        ],
        ["a","b","c"],
      ),
      q(
        "typeof-null-why",
        L("Why doesn't TC39 fix old mistakes such as `typeof null === \"object\"`?", "Чому TC39 не виправляє давні помилки на кшталт `typeof null === \"object\"`?"),
        [
          L("Engines can't be updated", "Рушії не можна оновити"),
          L("A fix would break old websites", "Це зламало б наявні сайти"),
          L("Nobody has noticed the mistake", "Ніхто не помітив помилки"),
          L("It is fixed in strict mode", "У строгому режимі це виправлено"),
        ],
        "b",
        L("A fix would break existing websites that rely on the old behaviour", "Виправлення зламало б наявні сайти, що покладаються на стару поведінку"),
      ),
    ]),
  ],
};

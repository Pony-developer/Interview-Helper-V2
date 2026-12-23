import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const controlFlowModule: ModuleDef = {
  slug: "control-flow",
  title: L("Conditions and loops", "Умови та цикли"),
  slides: [
    lecture("conditionals", L("if, ternary and switch", "if, тернарний оператор і switch")),
    lecture("loops", L("Loops", "Цикли")),
    jsPractice({
      slug: "fizzbuzz",
      title: L("Practice: FizzBuzz", "Практика: FizzBuzz"),
      starter: `for (let i = 1; i <= 15; i++) {
  // Your code here
}
`,
      solution: `for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) console.log("FizzBuzz");
  else if (i % 3 === 0) console.log("Fizz");
  else if (i % 5 === 0) console.log("Buzz");
  else console.log(i);
}
`,
      expectedOutput: "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n",
    }),
    jsPractice({
      slug: "pyramid",
      title: L("Practice: Draw a pyramid", "Практика: Намалюйте піраміду"),
      starter: `function pyramid(height) {
  return "";
}

console.log(pyramid(4));
console.log(pyramid(2));
`,
      solution: `function pyramid(height) {
  const rows = [];
  for (let k = 1; k <= height; k++) {
    rows.push(" ".repeat(height - k) + "*".repeat(2 * k - 1));
  }
  return rows.join("\\n");
}

console.log(pyramid(4));
console.log(pyramid(2));
`,
      expectedOutput: "   *\n  ***\n *****\n*******\n *\n***\n",
    }),
    jsPractice({
      slug: "primes",
      title: L("Practice: Prime numbers", "Практика: Прості числа"),
      starter: `function primesUpTo(n) {
  const primes = [];
  return primes;
}

console.log(primesUpTo(30).join(" "));
console.log(primesUpTo(1).length, primesUpTo(2).length, primesUpTo(1000).length);
`,
      solution: `function primesUpTo(n) {
  const primes = [];
  outer: for (let candidate = 2; candidate <= n; candidate++) {
    for (let d = 2; d * d <= candidate; d++) {
      if (candidate % d === 0) continue outer;
    }
    primes.push(candidate);
  }
  return primes;
}

console.log(primesUpTo(30).join(" "));
console.log(primesUpTo(1).length, primesUpTo(2).length, primesUpTo(1000).length);
`,
      expectedOutput: "2 3 5 7 11 13 17 19 23 29\n0 1 168\n",
    }),
    quiz("control-flow-quiz", L("Quiz: Conditions and loops", "Квіз: Умови та цикли"), [
      q(
        "switch-strict",
        L("What does this print?\n\n```js\nswitch (\"1\") {\n  case 1:\n    console.log(\"number\");\n  default:\n    console.log(\"default\");\n}\n```", "Що це надрукує?\n\n```js\nswitch (\"1\") {\n  case 1:\n    console.log(\"number\");\n  default:\n    console.log(\"default\");\n}\n```"),
        [
          L("Nothing", "Нічого"),
          L("`default`", "`default`"),
          L("`number`, then `default`", "`number`, потім `default`"),
          L("`number`", "`number`"),
        ],
        "b",
      ),
      q(
        "fallthrough",
        L("What does this print?\n\n```js\nconst x = 1;\nswitch (x) {\n  case 1: console.log(\"a\");\n  case 2: console.log(\"b\"); break;\n  case 3: console.log(\"c\");\n}\n```", "Що це надрукує?\n\n```js\nconst x = 1;\nswitch (x) {\n  case 1: console.log(\"a\");\n  case 2: console.log(\"b\"); break;\n  case 3: console.log(\"c\");\n}\n```"),
        [
          L("A SyntaxError", "SyntaxError"),
          L("`a`, then `b`", "`a`, потім `b`"),
          L("`a`, `b`, `c`", "`a`, `b`, `c`"),
          L("Only `a`", "Лише `a`"),
        ],
        "b",
      ),
      q(
        "do-while",
        L("How many times does the body of a `do...while (false)` loop run?", "Скільки разів виконається тіло циклу `do...while (false)`?"),
        [
          L("It is a syntax error", "Це синтаксична помилка"),
          L("Forever", "Нескінченно"),
          L("Zero times", "Жодного"),
          L("Once", "Один раз"),
        ],
        "d",
      ),
      q(
        "for-in-array",
        L("Why is `for...in` a poor choice for arrays?", "Чому `for...in` — поганий вибір для масивів?"),
        [
          L("It also visits extra and inherited enumerable properties", "Він обходить і додаткові та успадковані перелічувані властивості"),
          L("It changes the array", "Він змінює масив"),
          L("It can't be used with `break`", "У ньому не можна вжити `break`"),
          L("The keys are strings, so `i + 1` joins text", "Ключі — рядки, тож `i + 1` з'єднує текст"),
        ],
        ["a","d"],
      ),
      q(
        "foreach-break",
        L("How do you stop `array.forEach(...)` halfway?", "Як зупинити `array.forEach(...)` на півдорозі?"),
        [
          L("With `break`", "Через `break`"),
          L("Only by throwing", "Лише помилкою"),
          L("With `return false`", "Через `return false`"),
          L("With `continue`", "Через `continue`"),
        ],
        "b",
        L("You can't without throwing; use `for...of`, `some` or `find` instead", "Без викидання помилки ніяк; беріть `for...of`, `some` чи `find`"),
      ),
      q(
        "loop-var",
        L("What does this print?\n\n```js\nlet sum = 0;\nfor (let i = 0; i < 5; i++) {\n  if (i === 1) continue;\n  if (i === 4) break;\n  sum += i;\n}\nconsole.log(sum);\n```", "Що це надрукує?\n\n```js\nlet sum = 0;\nfor (let i = 0; i < 5; i++) {\n  if (i === 1) continue;\n  if (i === 4) break;\n  sum += i;\n}\nconsole.log(sum);\n```"),
        [
          L("`5`", "`5`"),
          L("`9`", "`9`"),
          L("`6`", "`6`"),
          L("`10`", "`10`"),
        ],
        "a",
      ),
    ]),
  ],
};

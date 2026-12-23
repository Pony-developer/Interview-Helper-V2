import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const gettingStartedModule: ModuleDef = {
  slug: "getting-started",
  title: L("Getting started with TypeScript", "Початок роботи з TypeScript"),
  slides: [
    lecture("why-typescript", L("What TypeScript is and how it runs", "Що таке TypeScript і як він виконується")),
    lecture("basic-types", L("Basic types and inference", "Базові типи та виведення типів")),
    tsPractice({
      slug: "typed-receipt",
      title: L("Practice: A typed receipt", "Практика: Типізований чек"),
      starter: `type Item = { name: string; price: number; qty: number; discount?: number };
type Currency = "UAH" | "USD";

function lineTotal(item: Item): number {
  return 0;
}

function receipt(items: Item[], currency: Currency): string[] {
  return [];
}

const cart: Item[] = [
  { name: "Tea", price: 45.5, qty: 2 },
  { name: "Cake", price: 120, qty: 1, discount: 10 },
  { name: "Mug", price: 199.99, qty: 3, discount: 25 },
];
console.log(lineTotal(cart[0]), lineTotal(cart[1]), lineTotal(cart[2]));
console.log(receipt(cart, "UAH").join("\\n"));
console.log(receipt([{ name: "Pen", price: 1.2, qty: 5 }], "USD").join("\\n"));
console.log(receipt([], "USD"));
`,
      solution: `type Item = { name: string; price: number; qty: number; discount?: number };
type Currency = "UAH" | "USD";

function lineTotal(item: Item): number {
  const gross = item.price * item.qty;
  const off = (gross * (item.discount ?? 0)) / 100;
  return Math.round((gross - off) * 100) / 100;
}

function receipt(items: Item[], currency: Currency): string[] {
  if (items.length === 0) return ["Nothing to pay"];
  const lines = items.map((item) => \`\${item.name} x\${item.qty}: \${lineTotal(item).toFixed(2)} \${currency}\`);
  const total = items.reduce((sum, item) => sum + lineTotal(item), 0);
  return [...lines, \`Total: \${total.toFixed(2)} \${currency}\`];
}

const cart: Item[] = [
  { name: "Tea", price: 45.5, qty: 2 },
  { name: "Cake", price: 120, qty: 1, discount: 10 },
  { name: "Mug", price: 199.99, qty: 3, discount: 25 },
];
console.log(lineTotal(cart[0]), lineTotal(cart[1]), lineTotal(cart[2]));
console.log(receipt(cart, "UAH").join("\\n"));
console.log(receipt([{ name: "Pen", price: 1.2, qty: 5 }], "USD").join("\\n"));
console.log(receipt([], "USD"));
`,
      expectedOutput: "91 108 449.98\nTea x2: 91.00 UAH\nCake x1: 108.00 UAH\nMug x3: 449.98 UAH\nTotal: 648.98 UAH\nPen x5: 6.00 USD\nTotal: 6.00 USD\n[ 'Nothing to pay' ]\n",
    }),
    quiz("basics-quiz", L("Quiz: TypeScript basics", "Квіз: Основи TypeScript"), [
      q(
        "erasure",
        L("What happens to type annotations when TypeScript is compiled to JavaScript?", "Що стається з анотаціями типів, коли TypeScript компілюється в JavaScript?"),
        [
          L("They turn into runtime checks", "Вони перетворюються на перевірки під час виконання"),
          L("They are erased: the output is plain JavaScript", "Їх стирають: на виході звичайний JavaScript"),
          L("They are kept as comments for the browser", "Їх лишають як коментарі для браузера"),
          L("They are moved into a .d.ts file that the browser loads", "Їх переносять у файл .d.ts, який завантажує браузер"),
        ],
        "b",
      ),
      q(
        "type-error-emit",
        L("By default, what does `tsc` do with a file that has a type error?", "Що за замовчуванням робить `tsc` з файлом, у якому є помилка типів?"),
        [
          L("Reports the error and still writes the JavaScript", "Повідомляє про помилку й усе одно записує JavaScript"),
          L("Refuses to write any output", "Відмовляється щось записувати"),
          L("Silently fixes the type", "Мовчки виправляє тип"),
          L("Writes the file with the wrong line removed", "Записує файл без хибного рядка"),
        ],
        "a",
      ),
      q(
        "inference",
        L("What type does TypeScript infer for `const status = \"draft\"`?", "Який тип TypeScript виводить для `const status = \"draft\"`?"),
        [
          L("`string`", "`string`"),
          L("`any`", "`any`"),
          L("`\"draft\"`", "`\"draft\"`"),
          L("`String`", "`String`"),
        ],
        "c",
        L("The literal type `\"draft\"`", "Літеральний тип `\"draft\"`"),
      ),
      q(
        "annotate-where",
        L("Where are explicit annotations most useful? Choose all that apply.", "Де явні анотації найкорисніші? Оберіть усі правильні варіанти."),
        [
          L("Function parameters", "Параметри функцій"),
          L("Empty arrays that will be filled later", "Порожні масиви, які згодом заповнять"),
          L("`const x = 5`", "`const x = 5`"),
          L("The return type of a public function", "Тип результату публічної функції"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "strict",
        L("What does `\"strict\": true` in tsconfig.json turn on, among other checks?", "Що, серед інших перевірок, вмикає `\"strict\": true` у tsconfig.json?"),
        [
          L("Minification of the output", "Мініфікацію результату"),
          L("`strictNullChecks` and `noImplicitAny`", "`strictNullChecks` і `noImplicitAny`"),
          L("Running the tests before compiling", "Запуск тестів перед компіляцією"),
          L("Checking types at run time", "Перевірку типів під час виконання"),
        ],
        "b",
      ),
      q(
        "tuple",
        L("Which declaration is a tuple?", "Яке оголошення є кортежем?"),
        [
          L("`let a: string[]`", "`let a: string[]`"),
          L("`let a: Array<string | number>`", "`let a: Array<string | number>`"),
          L("`let a: [string, number]`", "`let a: [string, number]`"),
          L("`let a: { 0: string }[]`", "`let a: { 0: string }[]`"),
        ],
        "c",
      ),
    ]),
  ],
};

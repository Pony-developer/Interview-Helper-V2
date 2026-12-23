import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const functionsModule: ModuleDef = {
  slug: "functions",
  title: L("Typing functions", "Типізація функцій"),
  slides: [
    lecture("function-types", L("Parameters, results and function types", "Параметри, результати та типи функцій")),
    lecture("overloads-this", L("Overloads, this and void callbacks", "Перевантаження, this і void-колбеки")),
    tsPractice({
      slug: "price-rules",
      title: L("Practice: Price rules", "Практика: Правила ціни"),
      starter: `type Currency = "UAH" | "USD" | "EUR";
type PriceRule = (price: number) => number;

const SYMBOLS = { UAH: "₴", USD: "$", EUR: "€" };

function formatPrice(amount: number, currency?: Currency): string;
function formatPrice(amounts: number[], currency?: Currency): string[];
function formatPrice(value: number | number[], currency: Currency = "UAH"): string | string[] {
  return "";
}

function makeDiscount(percent: number): PriceRule {
  return (price) => price;
}

const minus = (amount: number): PriceRule => (price) => price;

function applyAll(price: number, ...rules: PriceRule[]): number {
  return price;
}

console.log(formatPrice(5));
console.log(formatPrice(1234.5, "USD"));
console.log(formatPrice([1, 2.5], "EUR"));
const tenOff = makeDiscount(10);
console.log(tenOff(200), makeDiscount(25)(99.99));
console.log(applyAll(500, tenOff, minus(50), makeDiscount(50)));
console.log(applyAll(30, minus(50), tenOff));
console.log(applyAll(42));
`,
      solution: `type Currency = "UAH" | "USD" | "EUR";
type PriceRule = (price: number) => number;

const SYMBOLS = { UAH: "₴", USD: "$", EUR: "€" };

function formatPrice(amount: number, currency?: Currency): string;
function formatPrice(amounts: number[], currency?: Currency): string[];
function formatPrice(value: number | number[], currency: Currency = "UAH"): string | string[] {
  if (Array.isArray(value)) return value.map((amount) => formatPrice(amount, currency));
  return \`\${SYMBOLS[currency]}\${value.toFixed(2)}\`;
}

function makeDiscount(percent: number): PriceRule {
  return (price) => Math.round(price * (100 - percent)) / 100;
}

const minus = (amount: number): PriceRule => (price) => Math.max(0, price - amount);

function applyAll(price: number, ...rules: PriceRule[]): number {
  return rules.reduce((current, rule) => rule(current), price);
}

console.log(formatPrice(5));
console.log(formatPrice(1234.5, "USD"));
console.log(formatPrice([1, 2.5], "EUR"));
const tenOff = makeDiscount(10);
console.log(tenOff(200), makeDiscount(25)(99.99));
console.log(applyAll(500, tenOff, minus(50), makeDiscount(50)));
console.log(applyAll(30, minus(50), tenOff));
console.log(applyAll(42));
`,
      expectedOutput: "₴5.00\n$1234.50\n[ '€1.00', '€2.50' ]\n180 74.99\n200\n0\n42\n",
    }),
    quiz("functions-quiz", L("Quiz: Typing functions", "Квіз: Типізація функцій"), [
      q(
        "optional-param",
        L("What is the type of `b` inside `function f(a: number, b?: string)`?", "Який тип має `b` усередині `function f(a: number, b?: string)`?"),
        [
          L("`string`", "`string`"),
          L("`string | undefined`", "`string | undefined`"),
          L("`string | null`", "`string | null`"),
          L("`any`", "`any`"),
        ],
        "b",
      ),
      q(
        "function-type",
        L("Which is a type of a function that takes a number and returns a string?", "Який тип описує функцію, що приймає число й повертає рядок?"),
        [
          L("`(n: number) => string`", "`(n: number) => string`"),
          L("`function(number): string`", "`function(number): string`"),
          L("`Function<number, string>`", "`Function<number, string>`"),
          L("`(number) -> string`", "`(number) -> string`"),
        ],
        "a",
      ),
      q(
        "overload-visible",
        L("A function has two overload signatures and one implementation signature. Which signatures can callers use?", "Функція має дві сигнатури перевантаження й одну сигнатуру реалізації. Які сигнатури доступні тим, хто її викликає?"),
        [
          L("All three", "Усі три"),
          L("Only the implementation signature", "Лише сигнатура реалізації"),
          L("Only the two overload signatures", "Лише дві сигнатури перевантаження"),
          L("Only the first overload", "Лише перше перевантаження"),
        ],
        "c",
      ),
      q(
        "void-callback",
        L("`forEach` expects `(x: number) => void`. Can you pass `(x) => list.push(x)`, which returns a number?", "`forEach` очікує `(x: number) => void`. Чи можна передати `(x) => list.push(x)`, що повертає число?"),
        [
          L("Yes", "Так"),
          L("No: the callback must return `undefined`", "Ні: колбек має повертати `undefined`"),
          L("Only with `as void`", "Лише з `as void`"),
          L("Only if `strict` is off", "Лише якщо `strict` вимкнено"),
        ],
        "a",
        L("Yes: a `void` callback type means the result is ignored", "Так: тип колбека `void` означає, що результат ігнорують"),
      ),
      q(
        "this-param",
        L("What does `function onClick(this: HTMLButtonElement, e: MouseEvent)` declare?", "Що оголошує `function onClick(this: HTMLButtonElement, e: MouseEvent)`?"),
        [
          L("A function with two parameters", "Функцію з двома параметрами"),
          L("The type of `this` inside the function", "Тип `this` усередині функції"),
          L("A method of the class HTMLButtonElement", "Метод класу HTMLButtonElement"),
          L("A syntax error", "Синтаксичну помилку"),
        ],
        "b",
        L("The type of `this` inside the function; callers pass only `e`", "Тип `this` усередині функції; викликач передає лише `e`"),
      ),
      q(
        "rest-type",
        L("How do you type a rest parameter that collects any number of strings?", "Як типізувати rest-параметр, що збирає будь-яку кількість рядків?"),
        [
          L("`...names: string`", "`...names: string`"),
          L("`...names: string[]`", "`...names: string[]`"),
          L("`names...: string[]`", "`names...: string[]`"),
          L("`...names: [string]`", "`...names: [string]`"),
        ],
        "b",
      ),
    ]),
  ],
};

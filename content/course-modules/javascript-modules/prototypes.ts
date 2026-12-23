import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const prototypesModule: ModuleDef = {
  slug: "prototypes",
  title: L("Properties and prototypes", "Властивості та прототипи"),
  slides: [
    lecture("property-descriptors", L("Property flags, getters and setters", "Прапорці властивостей, гетери й сетери")),
    lecture("prototype-chain", L("The prototype chain", "Ланцюг прототипів")),
    lecture("constructor-functions", L("Constructor functions and new", "Функції-конструктори та new")),
    jsPractice({
      slug: "own-new",
      title: L("Practice: Write your own new and instanceof", "Практика: Власні new та instanceof"),
      starter: `function create(Fn, ...args) {
  return {};
}

function isInstance(obj, Fn) {
  return false;
}

function Point(x, y) {
  this.x = x;
  this.y = y;
}
Point.prototype.sum = function () {
  return this.x + this.y;
};
function Weird() {
  this.lost = true;
  return { replaced: true };
}
function Number7() {
  this.ok = true;
  return 7;
}

const p = create(Point, 3, 4);
console.log(p.x, p.sum?.(), p.constructor === Point);
console.log(create(Weird), create(Number7).ok);
console.log(isInstance(p, Point), isInstance(p, Object), isInstance(p, Array));
console.log(isInstance([], Array), isInstance(5, Number), isInstance(null, Object));
`,
      solution: `function create(Fn, ...args) {
  const obj = Object.create(Fn.prototype);
  const result = Fn.apply(obj, args);
  const isObject = (typeof result === "object" && result !== null) || typeof result === "function";
  return isObject ? result : obj;
}

function isInstance(obj, Fn) {
  if (obj === null || (typeof obj !== "object" && typeof obj !== "function")) return false;
  let proto = Object.getPrototypeOf(obj);
  while (proto !== null) {
    if (proto === Fn.prototype) return true;
    proto = Object.getPrototypeOf(proto);
  }
  return false;
}

function Point(x, y) {
  this.x = x;
  this.y = y;
}
Point.prototype.sum = function () {
  return this.x + this.y;
};
function Weird() {
  this.lost = true;
  return { replaced: true };
}
function Number7() {
  this.ok = true;
  return 7;
}

const p = create(Point, 3, 4);
console.log(p.x, p.sum?.(), p.constructor === Point);
console.log(create(Weird), create(Number7).ok);
console.log(isInstance(p, Point), isInstance(p, Object), isInstance(p, Array));
console.log(isInstance([], Array), isInstance(5, Number), isInstance(null, Object));
`,
      expectedOutput: "3 7 true\n{ replaced: true } true\ntrue true false\ntrue false false\n",
    }),
    jsPractice({
      slug: "settings-chain",
      title: L("Practice: Layered settings", "Практика: Багаторівневі налаштування"),
      starter: `function layer(parent, values) {
  return { ...parent, ...values, source: () => "own" };
}

const defaults = layer(null, { theme: "light", size: 14 });
const user = layer(defaults, { theme: "dark" });

console.log(user.theme, user.size);
defaults.size = 16;
console.log(user.size);
console.log(user.source("theme"), user.source("size"), user.source("toString"));
console.log(Object.keys(user));
user.size = 20;
console.log(user.size, defaults.size, user.source("size"));
`,
      solution: `function layer(parent, values) {
  const obj = Object.create(parent);
  Object.assign(obj, values);
  Object.defineProperty(obj, "source", {
    value(key) {
      if (Object.hasOwn(obj, key)) return "own";
      return key in obj ? "inherited" : "missing";
    },
  });
  return obj;
}

const defaults = layer(null, { theme: "light", size: 14 });
const user = layer(defaults, { theme: "dark" });

console.log(user.theme, user.size);
defaults.size = 16;
console.log(user.size);
console.log(user.source("theme"), user.source("size"), user.source("toString"));
console.log(Object.keys(user));
user.size = 20;
console.log(user.size, defaults.size, user.source("size"));
`,
      expectedOutput: "dark 14\n16\nown inherited missing\n[ 'theme' ]\n20 16 own\n",
    }),
    quiz("prototypes-quiz", L("Quiz: Properties and prototypes", "Квіз: Властивості та прототипи"), [
      q(
        "lookup",
        L("What does this print?\n\n```js\nconst a = { x: 1 };\nconst b = Object.create(a);\nb.x = 2;\ndelete b.x;\nconsole.log(b.x);\n```", "Що це надрукує?\n\n```js\nconst a = { x: 1 };\nconst b = Object.create(a);\nb.x = 2;\ndelete b.x;\nconsole.log(b.x);\n```"),
        [
          L("A TypeError", "TypeError"),
          L("`1`", "`1`"),
          L("`2`", "`2`"),
          L("`undefined`", "`undefined`"),
        ],
        "b",
      ),
      q(
        "shared-array",
        L("What does this print?\n\n```js\nfunction Box() {}\nBox.prototype.items = [];\nconst p = new Box(), q = new Box();\np.items.push(1);\nq.items = [5];\nconsole.log(p.items.length, q.items.length, Box.prototype.items.length);\n```", "Що це надрукує?\n\n```js\nfunction Box() {}\nBox.prototype.items = [];\nconst p = new Box(), q = new Box();\np.items.push(1);\nq.items = [5];\nconsole.log(p.items.length, q.items.length, Box.prototype.items.length);\n```"),
        [
          L("`1 1 1`", "`1 1 1`"),
          L("`2 2 2`", "`2 2 2`"),
          L("`0 1 0`", "`0 1 0`"),
          L("`1 1 0`", "`1 1 0`"),
        ],
        "a",
      ),
      q(
        "proto-null",
        L("What is `Object.getPrototypeOf(Object.prototype)`?", "Чому дорівнює `Object.getPrototypeOf(Object.prototype)`?"),
        [
          L("`undefined`", "`undefined`"),
          L("`Object.prototype`", "`Object.prototype`"),
          L("`Function.prototype`", "`Function.prototype`"),
          L("`null`", "`null`"),
        ],
        "d",
      ),
      q(
        "fn-prototype",
        L("`function F() {}` and `const f = new F()`. Which is true?", "`function F() {}` та `const f = new F()`. Що правильно?"),
        [
          L("`Object.getPrototypeOf(f) === F.prototype`", "`Object.getPrototypeOf(f) === F.prototype`"),
          L("`f.prototype === F.prototype`", "`f.prototype === F.prototype`"),
          L("`Object.getPrototypeOf(F) === F.prototype`", "`Object.getPrototypeOf(F) === F.prototype`"),
          L("`f.prototype === F`", "`f.prototype === F`"),
        ],
        "a",
      ),
      q(
        "new-return",
        L("What does this print?\n\n```js\nfunction A() { this.x = 1; return { x: 2 }; }\nfunction B() { this.x = 1; return 2; }\nconsole.log(new A().x, new B().x);\n```", "Що це надрукує?\n\n```js\nfunction A() { this.x = 1; return { x: 2 }; }\nfunction B() { this.x = 1; return 2; }\nconsole.log(new A().x, new B().x);\n```"),
        [
          L("`2 2`", "`2 2`"),
          L("`2 1`", "`2 1`"),
          L("`1 1`", "`1 1`"),
          L("`1 2`", "`1 2`"),
        ],
        "b",
      ),
      q(
        "define-flags",
        L("A property is created with `Object.defineProperty(o, \"k\", { value: 1 })`. What is it like?", "Властивість створено через `Object.defineProperty(o, \"k\", { value: 1 })`. Яка вона?"),
        [
          L("Read-only and hidden from `Object.keys`", "Лише для читання, прихована від `Object.keys`"),
          L("Writable but can't be deleted", "Її можна змінювати, але не видаляти"),
          L("Read-only but visible in `Object.keys`", "Лише для читання, але видима в `Object.keys`"),
          L("Ordinary, like after `o.k = 1`", "Звичайна, як після `o.k = 1`"),
        ],
        "a",
        L("Read-only, hidden from `Object.keys` and can't be deleted", "Лише для читання, прихована від `Object.keys`, її не можна видалити"),
      ),
      q(
        "method-this",
        L("A method is found in the prototype of the prototype. What is `this` inside `obj.method()`?", "Метод знайдено в прототипі прототипу. Чому дорівнює `this` у `obj.method()`?"),
        [
          L("The prototype where the method was found", "Прототип, у якому знайдено метод"),
          L("`Object.prototype`", "`Object.prototype`"),
          L("`undefined`", "`undefined`"),
          L("`obj`", "`obj`"),
        ],
        "d",
      ),
      q(
        "extend-native",
        L("When is it acceptable to add a method to `Array.prototype`?", "Коли прийнятно додати метод до `Array.prototype`?"),
        [
          L("Never, it throws an error", "Ніколи, це кидає помилку"),
          L("Whenever it makes the code shorter", "Завжди, коли код стає коротшим"),
          L("In libraries, so that everybody can use it", "У бібліотеках, щоб користувалися всі"),
          L("When polyfilling a standard method", "Коли це поліфіл стандарту"),
        ],
        "d",
        L("When polyfilling a standard method missing in an old engine", "Коли це поліфіл стандартного методу, якого бракує старому рушію"),
      ),
    ]),
  ],
};

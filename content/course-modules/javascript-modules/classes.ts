import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const classesModule: ModuleDef = {
  slug: "classes",
  title: L("Classes", "Класи"),
  slides: [
    lecture("class-basics", L("Class syntax", "Синтаксис класів")),
    lecture("class-inheritance", L("Inheritance and super", "Успадкування та super")),
    lecture("mixins-instanceof", L("Mixins, instanceof and extending built-ins", "Домішки, instanceof і розширення вбудованих класів")),
    jsPractice({
      slug: "bank-account",
      title: L("Practice: A bank account", "Практика: Банківський рахунок"),
      starter: `class Account {
  constructor(owner) {
    this.owner = owner;
  }
}

class SavingsAccount extends Account {}

const a = new Account("Bob").deposit(70).withdraw(20);
console.log(\`\${a}\`, a.balance);
const s = new SavingsAccount("Ann", 0.1).deposit(100).addInterest();
console.log(\`\${s}\`);
console.log(Account.opened, s instanceof Account, Object.keys(a));
for (const action of [() => a.deposit(-1), () => a.deposit("5"), () => a.withdraw(1000)]) {
  try {
    action();
  } catch (e) {
    console.log(e.name, e.message);
  }
}
`,
      solution: `class Account {
  static opened = 0;
  #balance = 0;

  constructor(owner) {
    this.owner = owner;
    Account.opened++;
  }

  get balance() {
    return this.#balance;
  }

  static #check(sum) {
    if (typeof sum !== "number" || !(sum > 0)) throw new RangeError("bad sum");
  }

  deposit(sum) {
    Account.#check(sum);
    this.#balance += sum;
    return this;
  }

  withdraw(sum) {
    Account.#check(sum);
    if (sum > this.#balance) throw new Error("not enough money");
    this.#balance -= sum;
    return this;
  }

  toString() {
    return \`\${this.owner}: \${this.#balance}\`;
  }
}

class SavingsAccount extends Account {
  constructor(owner, rate) {
    super(owner);
    this.rate = rate;
  }

  addInterest() {
    return this.deposit(this.balance * this.rate);
  }

  toString() {
    return \`\${super.toString()} (\${this.rate * 100}%)\`;
  }
}

const a = new Account("Bob").deposit(70).withdraw(20);
console.log(\`\${a}\`, a.balance);
const s = new SavingsAccount("Ann", 0.1).deposit(100).addInterest();
console.log(\`\${s}\`);
console.log(Account.opened, s instanceof Account, Object.keys(a));
for (const action of [() => a.deposit(-1), () => a.deposit("5"), () => a.withdraw(1000)]) {
  try {
    action();
  } catch (e) {
    console.log(e.name, e.message);
  }
}
`,
      expectedOutput: "Bob: 50 50\nAnn: 110 (10%)\n2 true [ 'owner' ]\nRangeError bad sum\nRangeError bad sum\nError not enough money\n",
    }),
    jsPractice({
      slug: "event-emitter",
      title: L("Practice: Event emitter", "Практика: Генератор подій"),
      starter: `class Emitter {
  on(event, fn) {}
  once(event, fn) {}
  off(event, fn) {}
  emit(event, ...args) {}
}

const bus = new Emitter();
const stop = bus.on("msg", (text) => console.log("A", text));
bus.once("msg", (text) => console.log("B", text));
const c = (text) => console.log("C", text);
bus.on("msg", c);

console.log(bus.emit("msg", "hello"));
bus.emit("msg", "again");
stop?.();
bus.off("msg", c);
const d = () => console.log("D");
bus.once("msg", d);
bus.off("msg", d);
console.log(bus.emit("msg", "nobody"), bus.emit("other"));
`,
      solution: `class Emitter {
  #listeners = new Map();

  on(event, fn) {
    return this.#add(event, fn, false);
  }

  once(event, fn) {
    return this.#add(event, fn, true);
  }

  #add(event, fn, once) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, []);
    this.#listeners.get(event).push({ fn, once });
    return () => this.off(event, fn);
  }

  off(event, fn) {
    const list = this.#listeners.get(event) ?? [];
    this.#listeners.set(event, list.filter((l) => l.fn !== fn));
  }

  emit(event, ...args) {
    const list = this.#listeners.get(event) ?? [];
    for (const { fn, once } of [...list]) {
      if (once) this.off(event, fn);
      fn(...args);
    }
    return list.length > 0;
  }
}

const bus = new Emitter();
const stop = bus.on("msg", (text) => console.log("A", text));
bus.once("msg", (text) => console.log("B", text));
const c = (text) => console.log("C", text);
bus.on("msg", c);

console.log(bus.emit("msg", "hello"));
bus.emit("msg", "again");
stop?.();
bus.off("msg", c);
const d = () => console.log("D");
bus.once("msg", d);
bus.off("msg", d);
console.log(bus.emit("msg", "nobody"), bus.emit("other"));
`,
      expectedOutput: "A hello\nB hello\nC hello\ntrue\nA again\nC again\nfalse false\n",
    }),
    quiz("classes-quiz", L("Quiz: Classes", "Квіз: Класи"), [
      q(
        "typeof-class",
        L("What is `typeof class {}`?", "Чому дорівнює `typeof class {}`?"),
        [
          L("`\"object\"`", "`\"object\"`"),
          L("`\"function\"`", "`\"function\"`"),
          L("`\"class\"`", "`\"class\"`"),
          L("`\"undefined\"`", "`\"undefined\"`"),
        ],
        "b",
      ),
      q(
        "super-before",
        L("What happens if a child's constructor uses `this` before `super()`?", "Що станеться, якщо конструктор нащадка звернеться до `this` перед `super()`?"),
        [
          L("A ReferenceError", "ReferenceError"),
          L("`this` is `undefined`", "`this` дорівнюватиме `undefined`"),
          L("Nothing special", "Нічого особливого"),
          L("`this` is an empty object", "`this` буде порожнім об'єктом"),
        ],
        "a",
      ),
      q(
        "field-order",
        L("What does this print?\n\n```js\nclass A {\n  constructor() { console.log(this.kind); }\n  kind = \"a\";\n}\nclass B extends A { kind = \"b\"; }\nnew B();\n```", "Що це надрукує?\n\n```js\nclass A {\n  constructor() { console.log(this.kind); }\n  kind = \"a\";\n}\nclass B extends A { kind = \"b\"; }\nnew B();\n```"),
        [
          L("`b`", "`b`"),
          L("A ReferenceError", "ReferenceError"),
          L("`undefined`", "`undefined`"),
          L("`a`", "`a`"),
        ],
        "d",
      ),
      q(
        "private",
        L("What is true about `#private` fields?", "Що правда про поля `#private`?"),
        [
          L("They don't appear in `Object.keys`", "Їх немає в `Object.keys`"),
          L("Accessing one outside the class is a SyntaxError", "Звертання поза класом — SyntaxError"),
          L("They can be read with `obj[\"#name\"]`", "Їх можна прочитати через `obj[\"#name\"]`"),
          L("A child class can read them directly", "Клас-нащадок може читати їх напряму"),
        ],
        ["a","b"],
      ),
      q(
        "class-call",
        L("What happens when you call a class without `new`?", "Що станеться, якщо викликати клас без `new`?"),
        [
          L("It returns `undefined`", "Поверне `undefined`"),
          L("It works as a plain function", "Працюватиме як звичайна функція"),
          L("It creates a global object", "Створить глобальний об'єкт"),
          L("A TypeError", "TypeError"),
        ],
        "d",
      ),
      q(
        "static",
        L("How do you call the static method `create` of the class `User`?", "Як викликати статичний метод `create` класу `User`?"),
        [
          L("`User.prototype.create()`", "`User.prototype.create()`"),
          L("`User.create()`", "`User.create()`"),
          L("`this.create()` in any instance method", "`this.create()` у будь-якому методі екземпляра"),
          L("`new User().create()`", "`new User().create()`"),
        ],
        "b",
      ),
      q(
        "polymorphism",
        L("What does this print?\n\n```js\nclass A { hi() { return this.name(); } name() { return \"A\"; } }\nclass B extends A { name() { return \"B\"; } }\nconsole.log(new B().hi());\n```", "Що це надрукує?\n\n```js\nclass A { hi() { return this.name(); } name() { return \"A\"; } }\nclass B extends A { name() { return \"B\"; } }\nconsole.log(new B().hi());\n```"),
        [
          L("A TypeError", "TypeError"),
          L("`A`", "`A`"),
          L("`undefined`", "`undefined`"),
          L("`B`", "`B`"),
        ],
        "d",
      ),
      q(
        "composition",
        L("Why is composition often preferred to inheritance?", "Чому композицію часто обирають замість успадкування?"),
        [
          L("Inheritance is removed from modern JavaScript", "Успадкування вилучено із сучасного JavaScript"),
          L("Composition always runs faster", "Композиція завжди швидша"),
          L("Parts can be swapped and tested separately", "Частини можна замінювати окремо"),
          L("Classes can't have methods with the same name", "Класи не можуть мати методів з однаковим ім'ям"),
        ],
        "c",
        L("Parts can be swapped and tested separately, without a rigid hierarchy", "Частини можна замінювати й тестувати окремо, без жорсткої ієрархії"),
      ),
    ]),
  ],
};

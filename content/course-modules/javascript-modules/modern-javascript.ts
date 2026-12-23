import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const modernJavascriptModule: ModuleDef = {
  slug: "modern-javascript",
  title: L("Modern JavaScript by year", "Сучасний JavaScript за роками"),
  slides: [
    lecture("es6-to-es2020", L("From ES2015 to ES2020", "Від ES2015 до ES2020")),
    lecture("es2021-plus", L("ES2021 and newer", "ES2021 і новіше")),
    jsPractice({
      slug: "modernize",
      title: L("Practice: Modernise old code", "Практика: Осучасніть старий код"),
      starter: `function summary(order, options) {
  options = options || {};
  var currency = options.currency || "UAH";
  var discount = options.discount || 10;
  var city = (order && order.customer && order.customer.city) || "unknown";
  var items = order.items || [];
  items.sort(function (a, b) {
    return b.price - a.price;
  });
  var names = [];
  for (var i = 0; i < items.length; i++) {
    names.push(items[i].name + "=" + items[i].price + currency);
  }
  return city + ": " + names.join(", ") + " (-" + discount + "%)";
}

const order = { customer: { city: "Lviv" }, items: [{ name: "tea", price: 40 }, { name: "cake", price: 90 }] };
console.log(summary(order));
console.log(order.items.map((i) => i.name));
console.log(summary(order, { currency: "", discount: 0 }));
console.log(summary({ customer: { city: "" } }, { currency: "EUR" }));
console.log(summary({}));
`,
      solution: `function summary(order, { currency = "UAH", discount = 10 } = {}) {
  const city = order?.customer?.city ?? "unknown";
  const names = (order?.items ?? [])
    .toSorted((a, b) => b.price - a.price)
    .map(({ name, price }) => \`\${name}=\${price}\${currency}\`);
  return \`\${city}: \${names.join(", ")} (-\${discount}%)\`;
}

const order = { customer: { city: "Lviv" }, items: [{ name: "tea", price: 40 }, { name: "cake", price: 90 }] };
console.log(summary(order));
console.log(order.items.map((i) => i.name));
console.log(summary(order, { currency: "", discount: 0 }));
console.log(summary({ customer: { city: "" } }, { currency: "EUR" }));
console.log(summary({}));
`,
      expectedOutput: "Lviv: cake=90UAH, tea=40UAH (-10%)\n[ 'tea', 'cake' ]\nLviv: cake=90, tea=40 (-0%)\n:  (-10%)\nunknown:  (-10%)\n",
    }),
    quiz("modern-quiz", L("Quiz: Modern JavaScript", "Квіз: Сучасний JavaScript"), [
      q(
        "es6",
        L("Which features appeared in ES2015 (ES6)?", "Які можливості з'явилися в ES2015 (ES6)?"),
        [
          L("Arrow functions", "Стрілкові функції"),
          L("Classes", "Класи"),
          L("`Map` and `Set`", "`Map` і `Set`"),
          L("`async`/`await`", "`async`/`await`"),
        ],
        ["a","b","c"],
      ),
      q(
        "or-assign",
        L("What does this print?\n\n```js\nlet a = 0, b = 0;\na ||= 5;\nb ??= 5;\nconsole.log(a, b);\n```", "Що це надрукує?\n\n```js\nlet a = 0, b = 0;\na ||= 5;\nb ??= 5;\nconsole.log(a, b);\n```"),
        [
          L("`5 0`", "`5 0`"),
          L("`0 5`", "`0 5`"),
          L("`0 0`", "`0 0`"),
          L("`5 5`", "`5 5`"),
        ],
        "a",
      ),
      q(
        "tosorted",
        L("What is the difference between `sort` and `toSorted`?", "Яка різниця між `sort` і `toSorted`?"),
        [
          L("`toSorted` is stable and `sort` isn't", "`toSorted` стабільний, а `sort` — ні"),
          L("They are the same", "Нічим не різняться"),
          L("`toSorted` sorts numbers correctly without a comparator", "`toSorted` правильно сортує числа без функції порівняння"),
          L("`toSorted` returns a new array, `sort` changes the original", "`toSorted` повертає новий масив, `sort` змінює вихідний"),
        ],
        "d",
      ),
      q(
        "chain-short",
        L("What does this print?\n\n```js\nconst user = null;\nlet n = 0;\nconsole.log(user?.tags[n++], n);\n```", "Що це надрукує?\n\n```js\nconst user = null;\nlet n = 0;\nconsole.log(user?.tags[n++], n);\n```"),
        [
          L("`undefined 0`", "`undefined 0`"),
          L("`undefined 1`", "`undefined 1`"),
          L("`null 0`", "`null 0`"),
          L("A TypeError", "TypeError"),
        ],
        "a",
      ),
      q(
        "stage",
        L("A TC39 proposal is at stage 3. What does that mean?", "Пропозиція TC39 на стадії 3. Що це означає?"),
        [
          L("Browsers are implementing it", "Браузери його впроваджують"),
          L("It has been rejected", "Її відхилено"),
          L("It is only an idea", "Це лише ідея"),
          L("It is already in the standard", "Вона вже у стандарті"),
        ],
        "a",
        L("The design is finished and browsers are implementing it", "Проєкт завершено, браузери його впроваджують"),
      ),
      q(
        "private-syntax",
        L("Which syntax makes a class field truly private?", "Який синтаксис робить поле класу справді приватним?"),
        [
          L("`this.__name`", "`this.__name`"),
          L("`#name`", "`#name`"),
          L("`private name`", "`private name`"),
          L("`_name`", "`_name`"),
        ],
        "b",
      ),
    ]),
  ],
};

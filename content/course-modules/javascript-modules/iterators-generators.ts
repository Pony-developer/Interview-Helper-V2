import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const iteratorsGeneratorsModule: ModuleDef = {
  slug: "iterators-generators",
  title: L("Iterators and generators", "Ітератори та генератори"),
  slides: [
    lecture("iterators", L("The iteration protocol", "Протокол ітерації")),
    lecture("generators", L("Generators", "Генератори")),
    lecture("async-iteration", L("Async iterators and streams", "Асинхронні ітератори та потоки")),
    jsPractice({
      slug: "iterable-list",
      title: L("Practice: An iterable linked list", "Практика: Ітерабельний зв'язаний список"),
      starter: `class LinkedList {
  #head = null;
  #tail = null;

  add(value) {
    const node = { value, next: null, prev: null };
    // Connect the node
    return this;
  }

  *[Symbol.iterator]() {}

  *reversed() {}

  get size() {
    return 0;
  }
}

const list = new LinkedList().add("a").add("b").add("c");
console.log([...list], list.size);
const [first, ...rest] = list;
console.log(first, rest);
console.log([...list.reversed()].join(" < "));
console.log([...new LinkedList()], new LinkedList().size);
`,
      solution: `class LinkedList {
  #head = null;
  #tail = null;
  #size = 0;

  add(value) {
    const node = { value, next: null, prev: this.#tail };
    if (this.#tail) this.#tail.next = node;
    else this.#head = node;
    this.#tail = node;
    this.#size++;
    return this;
  }

  *[Symbol.iterator]() {
    for (let node = this.#head; node; node = node.next) yield node.value;
  }

  *reversed() {
    for (let node = this.#tail; node; node = node.prev) yield node.value;
  }

  get size() {
    return this.#size;
  }
}

const list = new LinkedList().add("a").add("b").add("c");
console.log([...list], list.size);
const [first, ...rest] = list;
console.log(first, rest);
console.log([...list.reversed()].join(" < "));
console.log([...new LinkedList()], new LinkedList().size);
`,
      expectedOutput: "[ 'a', 'b', 'c' ] 3\na [ 'b', 'c' ]\nc < b < a\n[] 0\n",
    }),
    jsPractice({
      slug: "lazy-pipeline",
      title: L("Practice: A lazy pipeline", "Практика: Лінивий конвеєр"),
      starter: `function* fibonacci() {}
function* map(it, fn) {}
function* filter(it, test) {}
function* take(it, n) {}

let computed = 0;
const counted = map(fibonacci(), (x) => {
  computed++;
  return x;
});
const even = filter(counted, (x) => x % 2 === 0);
const squares = map(even, (x) => x * x);
console.log([...take(squares, 5)]);
console.log("computed:", computed);
console.log([...take(map([1], () => console.log("touched")), 0)]);
`,
      solution: `function* fibonacci() {
  let [a, b] = [0, 1];
  while (true) {
    yield a;
    [a, b] = [b, a + b];
  }
}

function* map(it, fn) {
  for (const x of it) yield fn(x);
}

function* filter(it, test) {
  for (const x of it) if (test(x)) yield x;
}

function* take(it, n) {
  if (n <= 0) return;
  for (const x of it) {
    yield x;
    if (--n === 0) return;
  }
}

let computed = 0;
const counted = map(fibonacci(), (x) => {
  computed++;
  return x;
});
const even = filter(counted, (x) => x % 2 === 0);
const squares = map(even, (x) => x * x);
console.log([...take(squares, 5)]);
console.log("computed:", computed);
console.log([...take(map([1], () => console.log("touched")), 0)]);
`,
      expectedOutput: "[ 0, 4, 64, 1156, 20736 ]\ncomputed: 13\n[]\n",
    }),
    jsPractice({
      slug: "paginate",
      title: L("Practice: Pages as one stream", "Практика: Сторінки як один потік"),
      starter: `async function* paginate(fetchPage) {}

async function findFirst(source, test) {
  return null;
}

const pages = { 1: { items: [1, 2], next: 2 }, 2: { items: [3, 4], next: 3 }, 3: { items: [5], next: null } };
async function fetchPage(n) {
  console.log("load page", n);
  await new Promise((r) => setTimeout(r, 5));
  return pages[n];
}

const all = [];
for await (const item of paginate(fetchPage)) all.push(item);
console.log(all);
console.log("found", await findFirst(paginate(fetchPage), (x) => x > 2));
console.log("found", await findFirst(paginate(fetchPage), (x) => x > 100));
`,
      solution: `async function* paginate(fetchPage) {
  let page = 1;
  while (page !== null) {
    const { items, next } = await fetchPage(page);
    yield* items;
    page = next;
  }
}

async function findFirst(source, test) {
  for await (const item of source) {
    if (test(item)) return item;
  }
  return null;
}

const pages = { 1: { items: [1, 2], next: 2 }, 2: { items: [3, 4], next: 3 }, 3: { items: [5], next: null } };
async function fetchPage(n) {
  console.log("load page", n);
  await new Promise((r) => setTimeout(r, 5));
  return pages[n];
}

const all = [];
for await (const item of paginate(fetchPage)) all.push(item);
console.log(all);
console.log("found", await findFirst(paginate(fetchPage), (x) => x > 2));
console.log("found", await findFirst(paginate(fetchPage), (x) => x > 100));
`,
      expectedOutput: "load page 1\nload page 2\nload page 3\n[ 1, 2, 3, 4, 5 ]\nload page 1\nload page 2\nfound 3\nload page 1\nload page 2\nload page 3\nfound null\n",
    }),
    quiz("generators-quiz", L("Quiz: Iterators and generators", "Квіз: Ітератори та генератори"), [
      q(
        "protocol",
        L("What makes an object usable in `for...of`?", "Що робить об'єкт придатним для `for...of`?"),
        [
          L("Being created by a class", "Створення через клас"),
          L("A `Symbol.iterator` method", "Метод `Symbol.iterator`"),
          L("A `length` property", "Властивість `length`"),
          L("A `forEach` method", "Метод `forEach`"),
        ],
        "b",
        L("A `[Symbol.iterator]()` method that returns an iterator", "Метод `[Symbol.iterator]()`, що повертає ітератор"),
      ),
      q(
        "lazy-start",
        L("What does this print?\n\n```js\nfunction* g() { console.log(\"run\"); yield 1; }\nconst it = g();\nconsole.log(\"created\");\n```", "Що це надрукує?\n\n```js\nfunction* g() { console.log(\"run\"); yield 1; }\nconst it = g();\nconsole.log(\"created\");\n```"),
        [
          L("`run created 1`", "`run created 1`"),
          L("`created`, then `run`", "`created`, потім `run`"),
          L("`run`, then `created`", "`run`, потім `created`"),
          L("Only `created`", "Лише `created`"),
        ],
        "d",
      ),
      q(
        "return-value",
        L("What does this print?\n\n```js\nfunction* g() { yield 1; yield 2; return 3; }\nconsole.log([...g()]);\n```", "Що це надрукує?\n\n```js\nfunction* g() { yield 1; yield 2; return 3; }\nconsole.log([...g()]);\n```"),
        [
          L("`[ 1, 2, undefined ]`", "`[ 1, 2, undefined ]`"),
          L("`[ 3 ]`", "`[ 3 ]`"),
          L("`[ 1, 2 ]`", "`[ 1, 2 ]`"),
          L("`[ 1, 2, 3 ]`", "`[ 1, 2, 3 ]`"),
        ],
        "c",
      ),
      q(
        "next-arg",
        L("What does this print?\n\n```js\nfunction* g() { const x = yield 1; console.log(x); }\nconst it = g();\nit.next(\"a\");\nit.next(\"b\");\n```", "Що це надрукує?\n\n```js\nfunction* g() { const x = yield 1; console.log(x); }\nconst it = g();\nit.next(\"a\");\nit.next(\"b\");\n```"),
        [
          L("`1`", "`1`"),
          L("`b`", "`b`"),
          L("`a`", "`a`"),
          L("`undefined`", "`undefined`"),
        ],
        "b",
      ),
      q(
        "object-spread-array",
        L("What happens in `[...{ a: 1 }]`?", "Що станеться в `[...{ a: 1 }]`?"),
        [
          L("`[\"a\"]`", "`[\"a\"]`"),
          L("`[[\"a\", 1]]`", "`[[\"a\", 1]]`"),
          L("`[1]`", "`[1]`"),
          L("A TypeError", "TypeError"),
        ],
        "d",
        L("A TypeError: a plain object isn't iterable", "TypeError: звичайний об'єкт не ітерабельний"),
      ),
      q(
        "for-await",
        L("When do you need `for await...of`?", "Коли потрібен `for await...of`?"),
        [
          L("When each next value arrives asynchronously", "Коли кожне наступне значення надходить асинхронно"),
          L("To run iterations in parallel", "Щоб виконувати ітерації паралельно"),
          L("Whenever the loop body has `await`", "Щоразу, коли в тілі циклу є `await`"),
          L("To speed up an ordinary array", "Щоб прискорити звичайний масив"),
        ],
        "a",
      ),
      q(
        "twice",
        L("What does this print?\n\n```js\nfunction* g() { yield 1; yield 2; }\nconst it = g();\nconsole.log([...it].length, [...it].length);\n```", "Що це надрукує?\n\n```js\nfunction* g() { yield 1; yield 2; }\nconst it = g();\nconsole.log([...it].length, [...it].length);\n```"),
        [
          L("`0 2`", "`0 2`"),
          L("`2 0`", "`2 0`"),
          L("A TypeError", "TypeError"),
          L("`2 2`", "`2 2`"),
        ],
        "b",
      ),
    ]),
  ],
};

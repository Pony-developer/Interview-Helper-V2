import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const promisesModule: ModuleDef = {
  slug: "promises",
  title: L("Promises", "Проміси"),
  slides: [
    lecture("promise-basics", L("From callbacks to promises", "Від колбеків до промісів")),
    lecture("promise-chaining", L("Chains and errors", "Ланцюжки та помилки")),
    lecture("promise-api", L("Running several promises", "Кілька промісів одночасно")),
    jsPractice({
      slug: "promisify",
      title: L("Practice: Promisify a callback API", "Практика: Промісифікація колбеків"),
      starter: `function promisify(fn) {
  return fn;
}

const store = {
  prefix: "file:",
  load(name, callback) {
    setTimeout(() => {
      if (name === "missing") callback(new Error("not found"));
      else callback(null, this.prefix + name);
    }, 5);
  },
};
store.loadAsync = promisify(store.load);

console.log(store.loadAsync("a", () => {}) instanceof Promise);
console.log(await store.loadAsync("notes"));
try {
  await store.loadAsync("missing");
} catch (e) {
  console.log("error:", e.message);
}
`,
      solution: `function promisify(fn) {
  return function (...args) {
    return new Promise((resolve, reject) => {
      fn.call(this, ...args, (error, result) => {
        if (error) reject(error);
        else resolve(result);
      });
    });
  };
}

const store = {
  prefix: "file:",
  load(name, callback) {
    setTimeout(() => {
      if (name === "missing") callback(new Error("not found"));
      else callback(null, this.prefix + name);
    }, 5);
  },
};
store.loadAsync = promisify(store.load);

console.log(store.loadAsync("a", () => {}) instanceof Promise);
console.log(await store.loadAsync("notes"));
try {
  await store.loadAsync("missing");
} catch (e) {
  console.log("error:", e.message);
}
`,
      expectedOutput: "true\nfile:notes\nerror: not found\n",
    }),
    jsPractice({
      slug: "own-promise-all",
      title: L("Practice: Write your own Promise.all", "Практика: Власний Promise.all"),
      starter: `function all(items) {
  return Promise.resolve([]);
}

function allSettled(items) {
  return Promise.resolve([]);
}

const wait = (ms, v) => new Promise((r) => setTimeout(r, ms, v));
const fail = (ms, m) => new Promise((_, rej) => setTimeout(rej, ms, new Error(m)));

console.log(await all([wait(30, "slow"), wait(5, "fast"), "plain"]));
console.log(await all([]));
await all([wait(5), fail(10, "first"), fail(20, "second")]).then(
  () => console.log("must fail"),
  (e) => console.log("rejected:", e.message),
);
const list = await allSettled([wait(5, 1), fail(5, "bad"), 3]);
for (const r of list) console.log(r.status, r.value ?? r.reason.message);
`,
      solution: `function all(items) {
  return new Promise((resolve, reject) => {
    const results = new Array(items.length);
    let left = items.length;
    if (left === 0) return resolve(results);
    items.forEach((item, i) => {
      Promise.resolve(item).then((value) => {
        results[i] = value;
        left--;
        if (left === 0) resolve(results);
      }, reject);
    });
  });
}

function allSettled(items) {
  return all(
    items.map((item) =>
      Promise.resolve(item).then(
        (value) => ({ status: "fulfilled", value }),
        (reason) => ({ status: "rejected", reason }),
      ),
    ),
  );
}

const wait = (ms, v) => new Promise((r) => setTimeout(r, ms, v));
const fail = (ms, m) => new Promise((_, rej) => setTimeout(rej, ms, new Error(m)));

console.log(await all([wait(30, "slow"), wait(5, "fast"), "plain"]));
console.log(await all([]));
await all([wait(5), fail(10, "first"), fail(20, "second")]).then(
  () => console.log("must fail"),
  (e) => console.log("rejected:", e.message),
);
const list = await allSettled([wait(5, 1), fail(5, "bad"), 3]);
for (const r of list) console.log(r.status, r.value ?? r.reason.message);
`,
      expectedOutput: "[ 'slow', 'fast', 'plain' ]\n[]\nrejected: first\nfulfilled 1\nrejected bad\nfulfilled 3\n",
    }),
    quiz("promises-quiz", L("Quiz: Promises", "Квіз: Проміси"), [
      q(
        "executor-sync",
        L("In which order are the numbers printed?\n\n```js\nconsole.log(1);\nnew Promise((resolve) => {\n  console.log(2);\n  resolve();\n  console.log(3);\n}).then(() => console.log(4));\nconsole.log(5);\n```", "У якому порядку надрукуються числа?\n\n```js\nconsole.log(1);\nnew Promise((resolve) => {\n  console.log(2);\n  resolve();\n  console.log(3);\n}).then(() => console.log(4));\nconsole.log(5);\n```"),
        [
          L("`1 2 3 5 4`", "`1 2 3 5 4`"),
          L("`1 2 3 4 5`", "`1 2 3 4 5`"),
          L("`1 2 5 3 4`", "`1 2 5 3 4`"),
          L("`1 5 2 3 4`", "`1 5 2 3 4`"),
        ],
        "a",
      ),
      q(
        "settle-once",
        L("What does this print?\n\n```js\nnew Promise((res, rej) => {\n  res(\"a\");\n  rej(new Error(\"b\"));\n  res(\"c\");\n}).then(console.log, (e) => console.log(e.message));\n```", "Що це надрукує?\n\n```js\nnew Promise((res, rej) => {\n  res(\"a\");\n  rej(new Error(\"b\"));\n  res(\"c\");\n}).then(console.log, (e) => console.log(e.message));\n```"),
        [
          L("`a`", "`a`"),
          L("`b`", "`b`"),
          L("`a`, then `b`", "`a`, потім `b`"),
          L("`c`", "`c`"),
        ],
        "a",
      ),
      q(
        "catch-continues",
        L("What does this print?\n\n```js\nPromise.reject(\"x\")\n  .catch(() => \"y\")\n  .then((v) => console.log(v));\n```", "Що це надрукує?\n\n```js\nPromise.reject(\"x\")\n  .catch(() => \"y\")\n  .then((v) => console.log(v));\n```"),
        [
          L("`y`", "`y`"),
          L("`undefined`", "`undefined`"),
          L("Nothing", "Нічого"),
          L("`x`", "`x`"),
        ],
        "a",
      ),
      q(
        "no-return",
        L("What does this print?\n\n```js\nPromise.resolve(1)\n  .then((x) => { x + 1; })\n  .then((x) => console.log(x));\n```", "Що це надрукує?\n\n```js\nPromise.resolve(1)\n  .then((x) => { x + 1; })\n  .then((x) => console.log(x));\n```"),
        [
          L("A TypeError", "TypeError"),
          L("`undefined`", "`undefined`"),
          L("`1`", "`1`"),
          L("`2`", "`2`"),
        ],
        "b",
      ),
      q(
        "all-fail",
        L("One of five promises in `Promise.all` is rejected. What happens to the other four operations?", "Один із п'яти промісів у `Promise.all` відхилено. Що буде з рештою чотирма операціями?"),
        [
          L("They keep running", "Вони тривають"),
          L("They are also rejected", "Вони теж відхиляються"),
          L("They restart", "Вони починаються заново"),
          L("They are cancelled", "Вони скасовуються"),
        ],
        "a",
        L("They keep running, but their results are ignored", "Вони тривають, але їхні результати ігноруються"),
      ),
      q(
        "any-vs-race",
        L("How does `Promise.any` differ from `Promise.race`?", "Чим `Promise.any` відрізняється від `Promise.race`?"),
        [
          L("They are the same", "Нічим"),
          L("`race` never fails", "`race` ніколи не буває невдалим"),
          L("`any` ignores failures", "`any` ігнорує невдачі"),
          L("`any` waits for all of them", "`any` чекає на всі"),
        ],
        "c",
        L("`any` waits for the first success and ignores failures, `race` takes the first to finish, even a failure", "`any` чекає першого успіху й ігнорує невдачі, `race` бере першого завершеного, навіть невдалого"),
      ),
      q(
        "then-value",
        L("What does this print?\n\n```js\nPromise.resolve(1).then(2).then((x) => console.log(x));\n```", "Що це надрукує?\n\n```js\nPromise.resolve(1).then(2).then((x) => console.log(x));\n```"),
        [
          L("`undefined`", "`undefined`"),
          L("A TypeError", "TypeError"),
          L("`2`", "`2`"),
          L("`1`", "`1`"),
        ],
        "d",
      ),
      q(
        "antipattern",
        L("What is wrong with `new Promise((res, rej) => fetchData().then(res).catch(rej))`?", "Що не так із `new Promise((res, rej) => fetchData().then(res).catch(rej))`?"),
        [
          L("`fetchData` will run twice", "`fetchData` виконається двічі"),
          L("It is a useless wrapper", "Це зайва обгортка"),
          L("It never settles", "Він ніколи не завершиться"),
          L("Nothing, this is the recommended form", "Нічого, це рекомендована форма"),
        ],
        "b",
        L("It is a useless wrapper: return `fetchData()` itself", "Це зайва обгортка: поверніть сам `fetchData()`"),
      ),
    ]),
  ],
};

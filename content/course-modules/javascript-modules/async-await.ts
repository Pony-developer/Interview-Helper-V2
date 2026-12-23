import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const asyncAwaitModule: ModuleDef = {
  slug: "async-await",
  title: L("async/await in practice", "async/await на практиці"),
  slides: [
    lecture("async-await-basics", L("async and await", "async і await")),
    lecture("async-patterns", L("Sequential, parallel, limited", "Послідовно, паралельно, з обмеженням")),
    lecture("cancellation-races", L("Cancellation and race conditions", "Скасування та стан гонитви")),
    jsPractice({
      slug: "promise-pool",
      title: L("Practice: Concurrency limit", "Практика: Обмеження паралельності"),
      starter: `async function mapLimit(items, limit, worker) {
  return Promise.all(items.map(worker));
}

let running = 0;
let peak = 0;
const work = async (n) => {
  running++;
  peak = Math.max(peak, running);
  await new Promise((r) => setTimeout(r, Math.max(1, 30 - n * 4)));
  running--;
  if (n === 99) throw new Error("bad item");
  return n * 10;
};

console.log(await mapLimit([1, 2, 3, 4, 5, 6], 2, work));
console.log("peak:", peak);
console.log(await mapLimit([], 3, work));
console.log(await mapLimit([1], 5, work));
try {
  await mapLimit([1, 99, 2], 2, work);
} catch (e) {
  console.log("error:", e.message);
}
`,
      solution: `async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

let running = 0;
let peak = 0;
const work = async (n) => {
  running++;
  peak = Math.max(peak, running);
  await new Promise((r) => setTimeout(r, Math.max(1, 30 - n * 4)));
  running--;
  if (n === 99) throw new Error("bad item");
  return n * 10;
};

console.log(await mapLimit([1, 2, 3, 4, 5, 6], 2, work));
console.log("peak:", peak);
console.log(await mapLimit([], 3, work));
console.log(await mapLimit([1], 5, work));
try {
  await mapLimit([1, 99, 2], 2, work);
} catch (e) {
  console.log("error:", e.message);
}
`,
      expectedOutput: "[ 10, 20, 30, 40, 50, 60 ]\npeak: 2\n[]\n[ 10 ]\nerror: bad item\n",
    }),
    jsPractice({
      slug: "retry-timeout",
      title: L("Practice: Retry with a time limit", "Практика: Повторні спроби з обмеженням часу"),
      starter: `function withTimeout(promise, ms) {
  return promise;
}

async function retry(fn, { times, timeout, delay }) {
  return fn(1);
}

const wait = (ms, v) => new Promise((r) => setTimeout(r, ms, v));
const options = { times: 3, timeout: 40, delay: 5 };

console.log(await retry(async (n) => {
  console.log("attempt", n);
  if (n === 1) throw new Error("refused");
  if (n === 2) return wait(200, "too late");
  return wait(5, "success");
}, options));

try {
  await retry(async (n) => {
    throw new Error("failed " + n);
  }, options);
} catch (e) {
  console.log(e.message);
}
console.log(await withTimeout(wait(5, "in time"), 50));
`,
      solution: `function withTimeout(promise, ms) {
  let timer;
  const limit = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("timeout")), ms);
  });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
}

async function retry(fn, { times, timeout, delay }) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await withTimeout(fn(attempt), timeout);
    } catch (error) {
      if (attempt === times) throw error;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

const wait = (ms, v) => new Promise((r) => setTimeout(r, ms, v));
const options = { times: 3, timeout: 40, delay: 5 };

console.log(await retry(async (n) => {
  console.log("attempt", n);
  if (n === 1) throw new Error("refused");
  if (n === 2) return wait(200, "too late");
  return wait(5, "success");
}, options));

try {
  await retry(async (n) => {
    throw new Error("failed " + n);
  }, options);
} catch (e) {
  console.log(e.message);
}
console.log(await withTimeout(wait(5, "in time"), 50));
`,
      expectedOutput: "attempt 1\nattempt 2\nattempt 3\nsuccess\nfailed 3\nin time\n",
    }),
    jsPractice({
      slug: "async-mutex",
      title: L("Practice: A queue for async operations", "Практика: Черга асинхронних операцій"),
      starter: `class Mutex {
  run(fn) {
    return fn();
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const lock = new Mutex();
let balance = 100;

async function withdraw(sum) {
  const before = balance;
  await wait(10);
  if (before < sum) throw new Error("not enough");
  balance = before - sum;
  return balance;
}

const results = await Promise.allSettled([withdraw(30), withdraw(90), withdraw(50)]);
console.log(results.map((r) => r.value ?? r.reason.message));
console.log("balance:", balance);
`,
      solution: `class Mutex {
  #tail = Promise.resolve();

  run(fn) {
    const result = this.#tail.then(() => fn());
    this.#tail = result.catch(() => {});
    return result;
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const lock = new Mutex();
let balance = 100;

async function withdraw(sum) {
  return lock.run(async () => {
    const before = balance;
    await wait(10);
    if (before < sum) throw new Error("not enough");
    balance = before - sum;
    return balance;
  });
}

const results = await Promise.allSettled([withdraw(30), withdraw(90), withdraw(50)]);
console.log(results.map((r) => r.value ?? r.reason.message));
console.log("balance:", balance);
`,
      expectedOutput: "[ 70, 'not enough', 20 ]\nbalance: 20\n",
    }),
    quiz("async-quiz", L("Quiz: async/await", "Квіз: async/await"), [
      q(
        "async-returns",
        L("What does the call `f()` give?\n\n```js\nasync function f() { return 5; }\n```", "Що дасть виклик `f()`?\n\n```js\nasync function f() { return 5; }\n```"),
        [
          L("`undefined`", "`undefined`"),
          L("`5`", "`5`"),
          L("A promise", "Проміс"),
          L("A function", "Функцію"),
        ],
        "c",
        L("A promise fulfilled with `5`", "Проміс, виконаний зі значенням `5`"),
      ),
      q(
        "await-order",
        L("In which order are the letters printed?\n\n```js\nasync function f() {\n  console.log(\"A\");\n  await null;\n  console.log(\"B\");\n}\nf();\nconsole.log(\"C\");\n```", "У якому порядку надрукуються літери?\n\n```js\nasync function f() {\n  console.log(\"A\");\n  await null;\n  console.log(\"B\");\n}\nf();\nconsole.log(\"C\");\n```"),
        [
          L("`A C B`", "`A C B`"),
          L("`A B C`", "`A B C`"),
          L("`A C`", "`A C`"),
          L("`C A B`", "`C A B`"),
        ],
        "a",
      ),
      q(
        "seq-time",
        L("`load()` takes 100 ms. How long does this take?\n\n```js\nconst p = load();\nconst q = load();\nawait p;\nawait q;\n```", "`load()` триває 100 мс. Скільки триватиме цей код?\n\n```js\nconst p = load();\nconst q = load();\nawait p;\nawait q;\n```"),
        [
          L("0 ms", "0 мс"),
          L("About 200 ms", "Близько 200 мс"),
          L("About 50 ms", "Близько 50 мс"),
          L("About 100 ms", "Близько 100 мс"),
        ],
        "d",
      ),
      q(
        "foreach",
        L("What does this print first?\n\n```js\n[1, 2].forEach(async (n) => {\n  await wait(10);\n  console.log(n);\n});\nconsole.log(\"done\");\n```", "Що це надрукує першим?\n\n```js\n[1, 2].forEach(async (n) => {\n  await wait(10);\n  console.log(n);\n});\nconsole.log(\"done\");\n```"),
        [
          L("`2`", "`2`"),
          L("`done`", "`done`"),
          L("`1`", "`1`"),
          L("Nothing: a SyntaxError", "Нічого: SyntaxError"),
        ],
        "b",
      ),
      q(
        "return-await",
        L("Why write `return await risky()` inside `try`?", "Навіщо всередині `try` писати `return await risky()`?"),
        [
          L("It is faster", "Так швидше"),
          L("So that this `catch` gets the rejection", "Щоб цей `catch` зловив відхилення"),
          L("It isn't allowed", "Так писати не можна"),
          L("Without it the function returns `undefined`", "Без нього функція поверне `undefined`"),
        ],
        "b",
        L("So that a rejection is caught by this function's `catch`", "Щоб відхилення зловив `catch` цієї функції"),
      ),
      q(
        "abort",
        L("What does `controller.abort()` do to a `fetch` that received its signal?", "Що зробить `controller.abort()` із `fetch`, який отримав його сигнал?"),
        [
          L("Interrupts it with `AbortError`", "Перерве його з `AbortError`"),
          L("Fulfils the promise with `null`", "Виконає проміс зі значенням `null`"),
          L("Only hides the result", "Лише приховає результат"),
          L("Restarts the request", "Почне запит заново"),
        ],
        "a",
        L("Interrupts the request and rejects the promise with `AbortError`", "Перерве запит і відхилить проміс з `AbortError`"),
      ),
      q(
        "race-fix",
        L("How can you prevent an old search answer from overwriting a newer one?", "Як не дати старій відповіді пошуку перекрити новішу?"),
        [
          L("Use `var` instead of `let`", "Узяти `var` замість `let`"),
          L("Compare the request number after `await` and ignore stale ones", "Порівняти номер запиту після `await` й ігнорувати застарілі"),
          L("Wrap the code in `try/catch`", "Загорнути код у `try/catch`"),
          L("Abort the previous request", "Скасувати попередній запит"),
        ],
        ["b","d"],
      ),
      q(
        "pool",
        L("You have 500 URLs. Why is `Promise.all(urls.map(fetch))` risky?", "Є 500 адрес. Чим ризикований `Promise.all(urls.map(fetch))`?"),
        [
          L("The results come in random order", "Результати надходять у випадковому порядку"),
          L("All 500 requests start at once", "Усі 500 запитів підуть одразу"),
          L("`Promise.all` accepts at most 100 promises", "`Promise.all` приймає щонайбільше 100 промісів"),
          L("It runs them one by one, too slowly", "Він виконує їх по одному, надто повільно"),
        ],
        "b",
        L("It starts all 500 requests at once and one failure loses everything", "Він одразу запускає всі 500 запитів, і одна невдача губить усе"),
      ),
    ]),
  ],
};

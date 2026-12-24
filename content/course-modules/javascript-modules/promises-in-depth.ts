import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

/** Questions whose code is the same in both languages. */
const code = (snippet: string) => `\n\n\`\`\`js\n${snippet}\n\`\`\``;
const prints = (snippet: string) => L(`What does this print?${code(snippet)}`, `Що це надрукує?${code(snippet)}`);
const order = (snippet: string) => L(`In which order?${code(snippet)}`, `У якому порядку?${code(snippet)}`);
const same = (text: string) => L(text, text);

const FIX_CHAIN_SETUP = `const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

function getUser(id) {
  return id > 0 ? wait(5, { id, name: "Ann" }) : Promise.reject(new RangeError("bad id"));
}

function getOrders(user) {
  return user.id === 2 ? Promise.reject(new Error("orders are down")) : wait(5, ["tea", "bun"]);
}

function closeSession(id) {
  return wait(5).then(() => console.log("session closed:", id));
}
`;

const FIX_CHAIN_CHECK = `
for (const id of [1, 2, 0]) {
  await report(id).then(
    (text) => console.log(text),
    (error) => console.log("caller got", error.name),
  );
}
`;

const RACE_ANY_CHECK = `
const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const fail = (ms, text) => new Promise((_, reject) => setTimeout(reject, ms, new Error(text)));
const show = (promise) => promise.then(
  (value) => console.log("ok:", value),
  (error) => console.log(error.name + ":", error.message, error.errors?.map((e) => e.message) ?? ""),
);

await show(race([wait(20, "slow"), wait(5, "fast")]));
await show(race([wait(20, "slow"), fail(5, "quick failure")]));
await show(race(new Set([wait(5, "late"), "plain value"])));
await show(any([fail(5, "mirror 1"), wait(20, "mirror 2")]));
await show(any([fail(15, "first"), fail(5, "second")]));
await show(any([]));
`;

const SEQUENCE_CHECK = `
const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const step = (name, ms, value) => (previous) => {
  console.log("start", name, "after", previous);
  return wait(ms, value);
};

console.log(await inSequence([step("a", 20, 1), step("b", 5, 2), (previous) => previous * 10]));
console.log(await inSequence([]));
try {
  await inSequence([
    step("c", 5, "C"),
    () => {
      throw new Error("broken");
    },
    step("never", 5, 0),
  ]);
} catch (error) {
  console.log(error.message, error.done);
}
`;

export const promisesInDepthModule: ModuleDef = {
  slug: "promises-in-depth",
  title: L("Promises in depth", "Проміси поглиблено"),
  slides: [
    lecture("promise-lifecycle", L("The life of a promise", "Життя проміса")),
    lecture("promise-chain-rules", L("Chains, branches and finally", "Ланцюжки, розгалуження та finally")),
    lecture("promise-errors", L("Errors that don't get lost", "Помилки, які не губляться")),
    jsPractice({
      slug: "fix-chain",
      title: L("Practice: Repair a broken chain", "Практика: Полагодити ланцюжок"),
      starter: `${FIX_CHAIN_SETUP}
function report(id) {
  return getUser(id)
    .catch((error) => console.log("failed:", error.message))
    .then((user) => {
      getOrders(user).then((orders) => \`\${user.name}: \${orders.length}\`);
    })
    .finally(() => {
      closeSession(id);
    });
}
${FIX_CHAIN_CHECK}`,
      solution: `${FIX_CHAIN_SETUP}
function report(id) {
  return getUser(id)
    .then((user) =>
      getOrders(user).then(
        (orders) => \`\${user.name}: \${orders.length}\`,
        () => \`\${user.name}: no orders\`,
      ),
    )
    .finally(() => closeSession(id));
}
${FIX_CHAIN_CHECK}`,
      expectedOutput: "session closed: 1\nAnn: 2\nsession closed: 2\nAnn: no orders\nsession closed: 0\ncaller got RangeError\n",
    }),
    lecture("promise-microtasks", L("The order of handlers", "Порядок обробників")),
    quiz("promise-order-quiz", L("Quiz: In which order?", "Квіз: У якому порядку?"), [
      q(
        "two-chains",
        order(`const p = Promise.resolve();\np.then(() => console.log("a1")).then(() => console.log("a2"));\np.then(() => console.log("b1")).then(() => console.log("b2"));`),
        [same("`a1 a2 b1 b2`"), same("`a1 b1 b2 a2`"), same("`b1 b2 a1 a2`"), same("`a1 b1 a2 b2`")],
        "d",
        L("The second `then` of a chain is queued only when the first one has run", "Другий `then` стає в чергу лише після виконання першого"),
      ),
      q(
        "executor-continues",
        order(`new Promise((resolve) => {\n  console.log(1);\n  resolve();\n  console.log(2);\n}).then(() => console.log(3));\nqueueMicrotask(() => console.log(4));\nconsole.log(5);`),
        [same("`1 3 2 4 5`"), same("`1 2 5 3 4`"), same("`1 2 5 4 3`"), same("`5 1 2 3 4`")],
        "b",
        L("The executor is synchronous, and `resolve` doesn't stop it. The microtasks go in the order they were queued", "Виконавець синхронний, і `resolve` його не зупиняє. Мікрозавдання йдуть у порядку черги"),
      ),
      q(
        "reject-pass",
        order(`Promise.reject(0)\n  .then(() => console.log("then"))\n  .catch(() => console.log("catch"));\nPromise.resolve()\n  .then(() => console.log("one"))\n  .then(() => console.log("two"));`),
        [same("`catch one two`"), same("`one two catch`"), same("`then one two`"), same("`one catch two`")],
        "d",
        L("The rejection spends one microtask on passing through `then`", "Відмова витрачає одне мікрозавдання на прохід крізь `then`"),
      ),
      q(
        "await-split",
        order(`async function f() {\n  console.log("a");\n  await null;\n  console.log("b");\n}\nf();\nPromise.resolve().then(() => console.log("c"));\nconsole.log("d");`),
        [same("`a d b c`"), same("`a b d c`"), same("`d a b c`"), same("`a d c b`")],
        "a",
        L("The code before `await` is synchronous; the rest joined the queue before `c`", "Код до `await` синхронний, а решта стала в чергу раніше за `c`"),
      ),
      q(
        "timer-between",
        order(`setTimeout(() => {\n  console.log("t1");\n  Promise.resolve().then(() => console.log("m"));\n});\nsetTimeout(() => console.log("t2"));`),
        [same("`t1 t2 m`"), same("`m t1 t2`"), same("`t1 m t2`"), same("`t2 t1 m`")],
        "c",
        L("All microtasks run between two tasks", "Між двома завданнями виконуються всі мікрозавдання"),
      ),
      q(
        "finally-order",
        order(`Promise.resolve("v")\n  .finally(() => {\n    console.log("f");\n    return "x";\n  })\n  .then(console.log);\nconsole.log("s");`),
        [same("`s f x`"), same("`f s v`"), same("`s v f`"), same("`s f v`")],
        "d",
        L("`finally` runs asynchronously too, and its returned value is dropped", "`finally` теж асинхронний, а повернене ним значення відкидається"),
      ),
      q(
        "endless",
        L("What happens to a timer if every microtask adds a new microtask?", "Що станеться з таймером, якщо кожне мікрозавдання додає нове?"),
        [L("It runs on time", "Він спрацює вчасно"), L("It never runs", "Він не спрацює ніколи"), L("It runs between microtasks", "Він спрацює між мікрозавданнями"), L("The engine throws an error", "Рушій кине помилку")],
        "b",
        L("The queue has to be empty before the next task starts", "Наступне завдання починається лише тоді, коли черга порожня"),
      ),
    ]),
    lecture("promise-combinators", L("all, any, race, try: edge cases", "all, any, race, try: крайні випадки")),
    jsPractice({
      slug: "own-race-any",
      title: L("Practice: Write your own race and any", "Практика: Власні race та any"),
      starter: `function race(items) {
  return Promise.all(items).then((values) => values[0]);
}

function any(items) {
  return race(items);
}
${RACE_ANY_CHECK}`,
      solution: `function race(items) {
  return new Promise((resolve, reject) => {
    for (const item of items) Promise.resolve(item).then(resolve, reject);
  });
}

function any(items) {
  return new Promise((resolve, reject) => {
    const list = [...items];
    const errors = new Array(list.length);
    let left = list.length;
    const giveUp = () => reject(new AggregateError(errors, "All promises were rejected"));
    if (left === 0) giveUp();
    list.forEach((item, i) => {
      Promise.resolve(item).then(resolve, (error) => {
        errors[i] = error;
        left--;
        if (left === 0) giveUp();
      });
    });
  });
}
${RACE_ANY_CHECK}`,
      expectedOutput: "ok: fast\nError: quick failure \nok: plain value\nok: mirror 2\nAggregateError: All promises were rejected [ 'first', 'second' ]\nAggregateError: All promises were rejected []\n",
    }),
    jsPractice({
      slug: "in-sequence",
      title: L("Practice: Tasks one after another", "Практика: Завдання по черзі"),
      starter: `function inSequence(tasks) {
  return Promise.all(tasks.map((task) => task()));
}
${SEQUENCE_CHECK}`,
      solution: `function inSequence(tasks) {
  const done = [];
  return tasks
    .reduce(
      (chain, task) =>
        chain.then(task).then((result) => {
          done.push(result);
          return result;
        }),
      Promise.resolve(),
    )
    .then(
      () => done,
      (error) => {
        error.done = done;
        throw error;
      },
    );
}
${SEQUENCE_CHECK}`,
      expectedOutput: "start a after undefined\nstart b after 1\n[ 1, 2, 20 ]\n[]\nstart c after undefined\nbroken [ 'C' ]\n",
    }),
    lecture("promise-pitfalls", L("Nine common mistakes", "Дев'ять поширених помилок")),
    quiz("promise-rules-quiz", L("Quiz: The rules of promises", "Квіз: Правила промісів"), [
      q(
        "resolved-pending",
        L(`What are the states of \`p\` and \`q\` right after this code?${code("const slow = new Promise((r) => setTimeout(r, 1000));\nconst p = Promise.resolve().then(() => slow);\nconst q = new Promise((resolve) => resolve(slow));")}`, `У якому стані \`p\` і \`q\` одразу після цього коду?${code("const slow = new Promise((r) => setTimeout(r, 1000));\nconst p = Promise.resolve().then(() => slow);\nconst q = new Promise((resolve) => resolve(slow));")}`),
        [L("Both are pending", "Обидва очікують"), L("Both are fulfilled", "Обидва виконані"), L("Only `q` is fulfilled", "Виконано лише `q`"), L("Only `p` is fulfilled", "Виконано лише `p`")],
        "a",
        L("`resolve(slow)` ties `q` to `slow`: its fate is decided, but there is no result yet", "`resolve(slow)` прив'язує `q` до `slow`: долю визначено, але результату ще немає"),
      ),
      q(
        "throw-in-timer",
        L(`Will \`catch\` run?${code("new Promise(() => {\n  setTimeout(() => {\n    throw new Error(\"oops\");\n  }, 10);\n}).catch(() => console.log(\"caught\"));")}`, `Чи спрацює \`catch\`?${code("new Promise(() => {\n  setTimeout(() => {\n    throw new Error(\"oops\");\n  }, 10);\n}).catch(() => console.log(\"caught\"));")}`),
        [L("Yes, after 10 ms", "Так, через 10 мс"), L("Yes, at once", "Так, одразу"), L("Only in Node", "Лише в Node"), L("No, the promise hangs", "Ні, проміс зависне")],
        "d",
        L("The hidden `try...catch` covers only the synchronous part of the executor", "Прихований `try...catch` охоплює лише синхронну частину виконавця"),
      ),
      q(
        "log-catch",
        prints(`Promise.reject(new Error("no"))\n  .catch((e) => console.log(e.message))\n  .then((v) => console.log("then", v));`),
        [L("Only `no`", "Лише `no`"), L("`no`, then `then undefined`", "`no`, потім `then undefined`"), L("`no`, then `then no`", "`no`, потім `then no`"), L("Only `then undefined`", "Лише `then undefined`")],
        "b",
        L("A `catch` that doesn't throw makes the chain successful, with the value it returned", "`catch`, який не кинув помилки, робить ланцюжок успішним зі значенням, яке повернув"),
      ),
      q(
        "finally-throw",
        prints(`Promise.resolve("ok")\n  .finally(() => { throw new Error("cleanup"); })\n  .then(console.log, (e) => console.log(e.message));`),
        [same("`ok`"), same("`undefined`"), same("`cleanup`"), L("`ok`, then `cleanup`", "`ok`, потім `cleanup`")],
        "c",
        L("A returned value is ignored, but an exception in `finally` replaces the result", "Повернене значення ігнорується, але виняток у `finally` замінює результат"),
      ),
      q(
        "empty-race",
        L("What happens to `Promise.race([])`?", "Що буде з `Promise.race([])`?"),
        [L("It gives `undefined`", "Дасть `undefined`"), L("It never settles", "Ніколи не завершиться"), L("It is rejected", "Відхилиться"), L("It gives `[]`", "Дасть `[]`")],
        "b",
        L("There is nobody to finish first. `all([])` gives `[]`, and `any([])` is rejected", "Нема кому фінішувати першим. `all([])` дає `[]`, а `any([])` відхиляється"),
      ),
      q(
        "second-arg",
        L("In `load().then(render, showError)`, whose errors does `showError` get?", "Чиї помилки отримує `showError` у `load().then(render, showError)`?"),
        [L("Only of `load`", "Лише `load`"), L("Only of `render`", "Лише `render`"), L("Of `load` and `render`", "`load` і `render`"), L("Of nobody", "Нічиї")],
        "a",
        L("Both callbacks belong to the same promise. To catch errors of `render` too, add a `catch` below", "Обидва колбеки належать тому самому промісу. Щоб ловити й помилки `render`, додайте нижче `catch`"),
      ),
      q(
        "race-state",
        prints(`let total = 0;\nconst get = async (n) => n;\nasync function add(n) {\n  total = total + (await get(n));\n}\nawait Promise.all([add(1), add(2)]);\nconsole.log(total);`),
        [same("`3`"), same("`0`"), same("`1`"), same("`2`")],
        "d",
        L("Both functions read `total` as `0` before they went to sleep", "Обидві функції прочитали `total` як `0` ще до паузи"),
      ),
      q(
        "async-filter",
        prints(`const even = async (n) => n % 2 === 0;\nconsole.log([1, 2, 3].filter(even).length);`),
        [same("`1`"), same("`3`"), same("`0`"), L("A TypeError", "TypeError")],
        "b",
        L("The callback returns a promise, and every object is truthy", "Колбек повертає проміс, а кожен об'єкт істинний"),
      ),
      q(
        "new-promise-need",
        L("Where is `new Promise` really needed?", "Де справді потрібен `new Promise`?"),
        [
          L("To wrap `setTimeout`", "Щоб обгорнути `setTimeout`"),
          L("To change the result of `fetch`", "Щоб змінити результат `fetch`"),
          L("To wait for a single event", "Щоб дочекатися однієї події"),
          L("To use `await` inside", "Щоб уживати всередині `await`"),
        ],
        ["a", "c"],
        L("Only where there is no promise yet. If you have one, continue its chain", "Лише там, де проміса ще немає. Якщо він є, продовжте його ланцюжок"),
      ),
    ]),
  ],
};

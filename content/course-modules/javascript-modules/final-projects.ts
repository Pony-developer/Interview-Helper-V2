import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const finalProjectsModule: ModuleDef = {
  slug: "final-projects",
  title: L("Final projects and test", "Підсумкові проєкти та тест"),
  slides: [
    lecture("final-plan", L("How to work on the projects", "Як працювати над проєктами")),
    jsPractice({
      slug: "calculator",
      title: L("Practice: Project: a calculator", "Практика: Проєкт: калькулятор"),
      starter: `function calc(text) {
  return Number(text);
}

for (const s of ["2 + 2 * 2", "(2 + 2) * 2", "10 / 4 - 1", "-3 + 5", "2 * -(1 + 2)", "2^3^2", "1.5*4", "8 - 3 - 2"]) {
  console.log(s, "=", calc(s));
}
for (const s of ["2 +", "(1", "1 2", "2 $ 2", ")"]) {
  try {
    console.log(s, "=", calc(s));
  } catch (e) {
    console.log(s, "->", e.message);
  }
}
`,
      solution: `function calc(text) {
  const tokens = text.match(/\\d+(?:\\.\\d+)?|\\S/g) ?? [];
  let pos = 0;
  const peek = () => tokens[pos];
  const fail = () => {
    throw new Error(\`Unexpected: \${peek() ?? "end"}\`);
  };

  function sum() {
    let left = product();
    while (peek() === "+" || peek() === "-") {
      const op = tokens[pos++];
      const right = product();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function product() {
    let left = unary();
    while (peek() === "*" || peek() === "/") {
      const op = tokens[pos++];
      const right = unary();
      left = op === "*" ? left * right : left / right;
    }
    return left;
  }

  function unary() {
    if (peek() === "-") {
      pos++;
      return -unary();
    }
    return power();
  }

  function power() {
    const base = atom();
    if (peek() !== "^") return base;
    pos++;
    return base ** unary();
  }

  function atom() {
    const token = peek();
    if (token === "(") {
      pos++;
      const value = sum();
      if (peek() !== ")") fail();
      pos++;
      return value;
    }
    if (token === undefined || !/^\\d/.test(token)) fail();
    pos++;
    return Number(token);
  }

  const result = sum();
  if (pos < tokens.length) fail();
  return result;
}

for (const s of ["2 + 2 * 2", "(2 + 2) * 2", "10 / 4 - 1", "-3 + 5", "2 * -(1 + 2)", "2^3^2", "1.5*4", "8 - 3 - 2"]) {
  console.log(s, "=", calc(s));
}
for (const s of ["2 +", "(1", "1 2", "2 $ 2", ")"]) {
  try {
    console.log(s, "=", calc(s));
  } catch (e) {
    console.log(s, "->", e.message);
  }
}
`,
      expectedOutput: "2 + 2 * 2 = 6\n(2 + 2) * 2 = 8\n10 / 4 - 1 = 1.5\n-3 + 5 = 2\n2 * -(1 + 2) = -6\n2^3^2 = 512\n1.5*4 = 6\n8 - 3 - 2 = 3\n2 + -> Unexpected: end\n(1 -> Unexpected: end\n1 2 -> Unexpected: 2\n2 $ 2 -> Unexpected: $\n) -> Unexpected: )\n",
    }),
    jsPractice({
      slug: "task-runner",
      title: L("Practice: Project: a task planner", "Практика: Проєкт: планувальник завдань"),
      starter: `async function runTasks(tasks) {
  const results = {};
  for (const [name, { run }] of Object.entries(tasks)) results[name] = await run({});
  return results;
}

const task = (name, ms, deps, value) => ({
  deps,
  async run(input) {
    console.log("start", name, input);
    await new Promise((r) => setTimeout(r, ms));
    console.log("done", name);
    return value;
  },
});

const results = await runTasks({
  page: task("page", 10, ["css", "js"], "page!"),
  css: task("css", 150, [], "css!"),
  js: task("js", 10, ["types"], "js!"),
  types: task("types", 10, [], "types!"),
});
console.log(Object.keys(results).sort().join(), results.page);

for (const bad of [
  { a: task("a", 1, ["ghost"]) },
  { a: task("a", 1, ["b"]), b: task("b", 1, ["c"]), c: task("c", 1, ["a"]) },
]) {
  await runTasks(bad).catch((e) => console.log(e.message));
}
`,
      solution: `function checkGraph(tasks) {
  const done = new Set();
  function visit(name, path) {
    if (!Object.hasOwn(tasks, name)) throw new Error(\`Unknown task: \${name}\`);
    if (path.includes(name)) throw new Error(\`Cycle: \${[...path.slice(path.indexOf(name)), name].join(" -> ")}\`);
    if (done.has(name)) return;
    for (const dep of tasks[name].deps) visit(dep, [...path, name]);
    done.add(name);
  }
  for (const name of Object.keys(tasks)) visit(name, []);
}

async function runTasks(tasks) {
  checkGraph(tasks);
  const started = new Map();

  function start(name) {
    if (!started.has(name)) started.set(name, execute(name));
    return started.get(name);
  }

  async function execute(name) {
    const { deps, run } = tasks[name];
    const values = await Promise.all(deps.map(start));
    return run(Object.fromEntries(deps.map((dep, i) => [dep, values[i]])));
  }

  const names = Object.keys(tasks);
  const values = await Promise.all(names.map(start));
  return Object.fromEntries(names.map((name, i) => [name, values[i]]));
}

const task = (name, ms, deps, value) => ({
  deps,
  async run(input) {
    console.log("start", name, input);
    await new Promise((r) => setTimeout(r, ms));
    console.log("done", name);
    return value;
  },
});

const results = await runTasks({
  page: task("page", 10, ["css", "js"], "page!"),
  css: task("css", 150, [], "css!"),
  js: task("js", 10, ["types"], "js!"),
  types: task("types", 10, [], "types!"),
});
console.log(Object.keys(results).sort().join(), results.page);

for (const bad of [
  { a: task("a", 1, ["ghost"]) },
  { a: task("a", 1, ["b"]), b: task("b", 1, ["c"]), c: task("c", 1, ["a"]) },
]) {
  await runTasks(bad).catch((e) => console.log(e.message));
}
`,
      expectedOutput: "start css {}\nstart types {}\ndone types\nstart js { types: 'types!' }\ndone js\ndone css\nstart page { css: 'css!', js: 'js!' }\ndone page\ncss,js,page,types page!\nUnknown task: ghost\nCycle: a -> b -> c -> a\n",
    }),
    jsPractice({
      slug: "signals",
      title: L("Practice: Project: a reactive spreadsheet", "Практика: Проєкт: реактивна таблиця"),
      starter: `function signal(value) {
  return { value };
}

function computed(fn) {
  return {
    get value() {
      return fn();
    },
  };
}

function effect(fn) {
  fn();
  return () => {};
}

const price = signal(10);
const count = signal(2);
const total = computed(() => {
  console.log("  computing");
  return price.value * count.value;
});
const stop = effect(() => console.log("total:", total.value));
count.value = 3;
count.value = 3;
console.log("cached:", total.value, total.value);
stop();
price.value = 100;
console.log("after stop:", total.value);

const on = signal(true);
const text = signal("a");
effect(() => console.log("shown:", on.value ? text.value : "hidden"));
on.value = false;
text.value = "b";
on.value = true;
`,
      solution: `let active = null;

function track(subscribers) {
  if (!active) return;
  subscribers.add(active);
  active.sources.add(subscribers);
}

function runTracked(observer, fn) {
  for (const subscribers of observer.sources) subscribers.delete(observer);
  observer.sources.clear();
  const previous = active;
  active = observer;
  try {
    return fn();
  } finally {
    active = previous;
  }
}

function signal(value) {
  const subscribers = new Set();
  return {
    get value() {
      track(subscribers);
      return value;
    },
    set value(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const observer of [...subscribers]) observer.notify();
    },
  };
}

function computed(fn) {
  const subscribers = new Set();
  let dirty = true;
  let cached;
  const self = {
    sources: new Set(),
    notify() {
      if (dirty) return;
      dirty = true;
      for (const observer of [...subscribers]) observer.notify();
    },
  };
  return {
    get value() {
      track(subscribers);
      if (dirty) {
        cached = runTracked(self, fn);
        dirty = false;
      }
      return cached;
    },
  };
}

function effect(fn) {
  const self = { sources: new Set(), notify: () => runTracked(self, fn) };
  self.notify();
  return () => {
    for (const subscribers of self.sources) subscribers.delete(self);
    self.sources.clear();
  };
}

const price = signal(10);
const count = signal(2);
const total = computed(() => {
  console.log("  computing");
  return price.value * count.value;
});
const stop = effect(() => console.log("total:", total.value));
count.value = 3;
count.value = 3;
console.log("cached:", total.value, total.value);
stop();
price.value = 100;
console.log("after stop:", total.value);

const on = signal(true);
const text = signal("a");
effect(() => console.log("shown:", on.value ? text.value : "hidden"));
on.value = false;
text.value = "b";
on.value = true;
`,
      expectedOutput: "  computing\ntotal: 20\n  computing\ntotal: 30\ncached: 30 30\n  computing\nafter stop: 300\nshown: a\nshown: hidden\nshown: b\n",
    }),
    jsPractice({
      slug: "todo-app",
      title: L("Practice: Project: a to-do application", "Практика: Проєкт: список справ"),
      starter: `class TodoApp {
  constructor(storage) {
    this.storage = storage;
  }
  add(text) {}
  toggle(id) {}
  remove(id) {}
  undo() {
    return false;
  }
  view(filter = "all") {
    return [];
  }
  subscribe(fn) {
    return () => {};
  }
}

let saved = null;
const storage = { load: () => saved, save: (s) => (saved = s) };
const app = new TodoApp(storage);
let changes = 0;
const off = app.subscribe((a) => (changes = a.view().length));

app.add("  Learn JS ");
app.add("Build a project");
app.toggle(1);
console.log(app.view());
console.log(app.view("active"), app.view("done"), changes);
app.remove(2);
console.log(app.view(), app.undo(), app.view().length);
app.remove(2);
off();
app.add("Rest");
console.log(app.view("active"), changes);
for (const action of [() => app.add("  "), () => app.toggle(42)]) {
  try {
    action();
  } catch (e) {
    console.log(e.message);
  }
}
console.log(new TodoApp(storage).view());
console.log(new TodoApp({ load: () => "{broken", save() {} }).view(), new TodoApp(storage).undo());
`,
      solution: `class TodoApp {
  #storage;
  #items = [];
  #nextId = 1;
  #history = [];
  #listeners = new Set();

  constructor(storage) {
    this.#storage = storage;
    try {
      const data = JSON.parse(storage.load());
      if (Array.isArray(data)) this.#items = data;
    } catch {
      this.#items = [];
    }
    this.#nextId = this.#items.reduce((max, t) => Math.max(max, t.id), 0) + 1;
  }

  #apply(items) {
    this.#items = items;
    this.#storage.save(JSON.stringify(items));
    for (const fn of [...this.#listeners]) fn(this);
  }

  #change(items) {
    this.#history.push(this.#items);
    this.#apply(items);
  }

  #require(id) {
    if (!this.#items.some((t) => t.id === id)) throw new Error("not found");
  }

  add(text) {
    const clean = text.trim();
    if (clean === "") throw new Error("empty");
    this.#change([...this.#items, { id: this.#nextId++, text: clean, done: false }]);
  }

  toggle(id) {
    this.#require(id);
    this.#change(this.#items.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  remove(id) {
    this.#require(id);
    this.#change(this.#items.filter((t) => t.id !== id));
  }

  undo() {
    if (this.#history.length === 0) return false;
    this.#apply(this.#history.pop());
    return true;
  }

  view(filter = "all") {
    return this.#items
      .filter((t) => filter === "all" || t.done === (filter === "done"))
      .map((t) => \`[\${t.done ? "x" : " "}] \${t.id} \${t.text}\`);
  }

  subscribe(fn) {
    this.#listeners.add(fn);
    return () => this.#listeners.delete(fn);
  }
}

let saved = null;
const storage = { load: () => saved, save: (s) => (saved = s) };
const app = new TodoApp(storage);
let changes = 0;
const off = app.subscribe((a) => (changes = a.view().length));

app.add("  Learn JS ");
app.add("Build a project");
app.toggle(1);
console.log(app.view());
console.log(app.view("active"), app.view("done"), changes);
app.remove(2);
console.log(app.view(), app.undo(), app.view().length);
app.remove(2);
off();
app.add("Rest");
console.log(app.view("active"), changes);
for (const action of [() => app.add("  "), () => app.toggle(42)]) {
  try {
    action();
  } catch (e) {
    console.log(e.message);
  }
}
console.log(new TodoApp(storage).view());
console.log(new TodoApp({ load: () => "{broken", save() {} }).view(), new TodoApp(storage).undo());
`,
      expectedOutput: "[ '[x] 1 Learn JS', '[ ] 2 Build a project' ]\n[ '[ ] 2 Build a project' ] [ '[x] 1 Learn JS' ] 2\n[ '[x] 1 Learn JS' ] true 2\n[ '[ ] 3 Rest' ] 1\nempty\nnot found\n[ '[x] 1 Learn JS', '[ ] 3 Rest' ]\n[] false\n",
    }),
    quiz("final-quiz", L("Quiz: Final test", "Квіз: Підсумковий тест"), [
      q(
        "typeof-chain",
        L("What is `typeof typeof 1`?", "Чому дорівнює `typeof typeof 1`?"),
        [
          L("`\"string\"`", "`\"string\"`"),
          L("`\"object\"`", "`\"object\"`"),
          L("`\"number\"`", "`\"number\"`"),
          L("`\"undefined\"`", "`\"undefined\"`"),
        ],
        "a",
      ),
      q(
        "compare-chain",
        L("What is `3 > 2 > 1`?", "Чому дорівнює `3 > 2 > 1`?"),
        [
          L("`true`", "`true`"),
          L("`false`", "`false`"),
          L("A SyntaxError", "SyntaxError"),
          L("`undefined`", "`undefined`"),
        ],
        "b",
      ),
      q(
        "float",
        L("How do you compare `0.1 + 0.2` with `0.3` correctly?", "Як правильно порівняти `0.1 + 0.2` із `0.3`?"),
        [
          L("`Math.abs(a - b) < 1e-9`", "`Math.abs(a - b) < 1e-9`"),
          L("`a == b`", "`a == b`"),
          L("`a === b`", "`a === b`"),
          L("`Object.is(a, b)`", "`Object.is(a, b)`"),
        ],
        "a",
        L("`Math.abs(a - b) < Number.EPSILON`", "`Math.abs(a - b) < Number.EPSILON`"),
      ),
      q(
        "sparse",
        L("What does this print?\n\n```js\nconst a = [1, 2, 3];\na[5] = 6;\nconsole.log(a.length, a.map((x) => 0)[4]);\n```", "Що це надрукує?\n\n```js\nconst a = [1, 2, 3];\na[5] = 6;\nconsole.log(a.length, a.map((x) => 0)[4]);\n```"),
        [
          L("`6 undefined`", "`6 undefined`"),
          L("`6 0`", "`6 0`"),
          L("`4 0`", "`4 0`"),
          L("`5 undefined`", "`5 undefined`"),
        ],
        "a",
      ),
      q(
        "delete-arr",
        L("What does this print?\n\n```js\nconst a = [\"x\", \"y\", \"z\"];\ndelete a[1];\nconsole.log(a.length, a[1]);\n```", "Що це надрукує?\n\n```js\nconst a = [\"x\", \"y\", \"z\"];\ndelete a[1];\nconsole.log(a.length, a[1]);\n```"),
        [
          L("`2 z`", "`2 z`"),
          L("`3 z`", "`3 z`"),
          L("`3 undefined`", "`3 undefined`"),
          L("`2 undefined`", "`2 undefined`"),
        ],
        "c",
      ),
      q(
        "default-scope",
        L("What does this print?\n\n```js\nlet x = 1;\nfunction f(a = x, x = 2) { return a; }\ntry { console.log(f()); } catch (e) { console.log(e.name); }\n```", "Що це надрукує?\n\n```js\nlet x = 1;\nfunction f(a = x, x = 2) { return a; }\ntry { console.log(f()); } catch (e) { console.log(e.name); }\n```"),
        [
          L("`2`", "`2`"),
          L("`ReferenceError`", "`ReferenceError`"),
          L("`undefined`", "`undefined`"),
          L("`1`", "`1`"),
        ],
        "b",
      ),
      q(
        "getter-this",
        L("What does this print?\n\n```js\nconst base = { get who() { return this.name; }, name: \"base\" };\nconst child = { __proto__: base, name: \"child\" };\nconsole.log(child.who);\n```", "Що це надрукує?\n\n```js\nconst base = { get who() { return this.name; }, name: \"base\" };\nconst child = { __proto__: base, name: \"child\" };\nconsole.log(child.who);\n```"),
        [
          L("`child`", "`child`"),
          L("`base`", "`base`"),
          L("`undefined`", "`undefined`"),
          L("A TypeError", "TypeError"),
        ],
        "a",
      ),
      q(
        "async-catch",
        L("What does this print?\n\n```js\nasync function f() { throw new Error(\"x\"); }\ntry { f(); console.log(\"ok\"); } catch { console.log(\"caught\"); }\n```", "Що це надрукує?\n\n```js\nasync function f() { throw new Error(\"x\"); }\ntry { f(); console.log(\"ok\"); } catch { console.log(\"caught\"); }\n```"),
        [
          L("`ok`", "`ok`"),
          L("`caught`", "`caught`"),
          L("`ok`, then `caught`", "`ok`, потім `caught`"),
          L("Nothing", "Нічого"),
        ],
        "a",
        L("`ok` (and an unhandled rejection)", "`ok` (і необроблене відхилення)"),
      ),
      q(
        "finally-value",
        L("What does this print?\n\n```js\nPromise.resolve(1).finally(() => 2).then(console.log);\n```", "Що це надрукує?\n\n```js\nPromise.resolve(1).finally(() => 2).then(console.log);\n```"),
        [
          L("`[1, 2]`", "`[1, 2]`"),
          L("`2`", "`2`"),
          L("`1`", "`1`"),
          L("`undefined`", "`undefined`"),
        ],
        "c",
      ),
      q(
        "set-size",
        L("What is `new Set(\"hello\").size`?", "Чому дорівнює `new Set(\"hello\").size`?"),
        [
          L("`1`", "`1`"),
          L("`2`", "`2`"),
          L("`4`", "`4`"),
          L("`5`", "`5`"),
        ],
        "c",
      ),
      q(
        "label-json",
        L("What is `JSON.stringify({ d: new Date(0), u: undefined, n: NaN })`?", "Чому дорівнює `JSON.stringify({ d: new Date(0), u: undefined, n: NaN })`?"),
        [
          L("`{\"d\":{},\"n\":NaN}`", "`{\"d\":{},\"n\":NaN}`"),
          L("`{\"d\":0,\"u\":null,\"n\":null}`", "`{\"d\":0,\"u\":null,\"n\":null}`"),
          L("A TypeError", "TypeError"),
          L("`{\"d\":\"1970-…\",\"n\":null}`", "`{\"d\":\"1970-…\",\"n\":null}`"),
        ],
        "d",
        L("`{\"d\":\"1970-01-01T00:00:00.000Z\",\"n\":null}`", "`{\"d\":\"1970-01-01T00:00:00.000Z\",\"n\":null}`"),
      ),
      q(
        "spread-null",
        L("What does `{ ...null, ...undefined, ...[1] }` give?", "Що дасть `{ ...null, ...undefined, ...[1] }`?"),
        [
          L("A TypeError", "TypeError"),
          L("`[1]`", "`[1]`"),
          L("`{ 0: 1 }`", "`{ 0: 1 }`"),
          L("`{ null: null, undefined: undefined }`", "`{ null: null, undefined: undefined }`"),
        ],
        "c",
      ),
      q(
        "iter-break",
        L("What happens to a generator when a `for...of` loop is left with `break`?", "Що стається з генератором, коли з циклу `for...of` виходять через `break`?"),
        [
          L("It throws an error", "Він кидає помилку"),
          L("It finishes, and its `finally` block runs", "Він завершується, і виконується його блок `finally`"),
          L("It continues in the background", "Він працює далі у фоні"),
          L("It starts again", "Він починається заново"),
        ],
        "b",
      ),
      q(
        "best-const",
        L("Which habits make JavaScript code more reliable?", "Які звички роблять код на JavaScript надійнішим?"),
        [
          L("Pure functions with effects at the edges", "Чисті функції, а ефекти по краях"),
          L("Tests for the edge cases", "Тести крайніх випадків"),
          L("`const` by default and `===`", "`const` за замовчуванням і `===`"),
          L("An empty `catch {}` around everything", "Порожній `catch {}` довкола всього"),
        ],
        ["a","b","c"],
      ),
      q(
        "event-loop-final",
        L("In which order are the letters printed?\n\n```js\nsetTimeout(() => console.log(\"T\"), 0);\n(async () => {\n  console.log(\"A\");\n  await 0;\n  console.log(\"M\");\n})();\nqueueMicrotask(() => console.log(\"Q\"));\nconsole.log(\"S\");\n```", "У якому порядку надрукуються літери?\n\n```js\nsetTimeout(() => console.log(\"T\"), 0);\n(async () => {\n  console.log(\"A\");\n  await 0;\n  console.log(\"M\");\n})();\nqueueMicrotask(() => console.log(\"Q\"));\nconsole.log(\"S\");\n```"),
        [
          L("`S A M Q T`", "`S A M Q T`"),
          L("`A M S Q T`", "`A M S Q T`"),
          L("`A S M Q T`", "`A S M Q T`"),
          L("`A S Q M T`", "`A S Q M T`"),
        ],
        "c",
      ),
    ]),
  ],
};

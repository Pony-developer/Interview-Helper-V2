import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const thisBindingModule: ModuleDef = {
  slug: "this-binding",
  title: L("this, call, apply and bind", "this, call, apply і bind"),
  slides: [
    lecture("this-rules", L("The rules of this", "Правила this")),
    lecture("call-apply-bind", L("call, apply, bind and arrow functions", "call, apply, bind і стрілкові функції")),
    lecture("decorators", L("Decorators: debounce, throttle and wrappers", "Декоратори: debounce, throttle та обгортки")),
    jsPractice({
      slug: "fix-this",
      title: L("Practice: Find the lost this", "Практика: Знайдіть утрачений this"),
      starter: `const playlist = {
  title: "Focus",
  tracks: ["Rain", "Waves"],

  describe: () => \`\${this?.title}: \${playlist.tracks.length} tracks\`,

  list() {
    return this.tracks.map(function (track) {
      return \`\${this?.title} / \${track}\`;
    });
  },

  later(callback) {
    const report = this.describe;
    setTimeout(() => callback(report()), 10);
  },
};

// --- don't change the code below ---
console.log(playlist.describe());
console.log(playlist.list());
playlist.later((text) => console.log("later:", text));
const other = { ...playlist, title: "Sleep", tracks: ["Night"] };
console.log(other.describe());
`,
      solution: `const playlist = {
  title: "Focus",
  tracks: ["Rain", "Waves"],

  describe() {
    return \`\${this.title}: \${this.tracks.length} tracks\`;
  },

  list() {
    return this.tracks.map((track) => \`\${this.title} / \${track}\`);
  },

  later(callback) {
    setTimeout(() => callback(this.describe()), 10);
  },
};

// --- don't change the code below ---
console.log(playlist.describe());
console.log(playlist.list());
playlist.later((text) => console.log("later:", text));
const other = { ...playlist, title: "Sleep", tracks: ["Night"] };
console.log(other.describe());
`,
      expectedOutput: "Focus: 2 tracks\n[ 'Focus / Rain', 'Focus / Waves' ]\nSleep: 1 tracks\nlater: Focus: 2 tracks\n",
    }),
    jsPractice({
      slug: "own-bind",
      title: L("Practice: Write your own bind", "Практика: Власний bind"),
      starter: `function bind(fn, context, ...preset) {
  return fn;
}

function call(fn, context, ...args) {}

function describe(a, b) {
  return \`\${this?.name}: \${a} \${b}\`;
}
const user = { name: "Ann" };

const bound = bind(describe, user, "one");
console.log(bound("two"));
console.log({ name: "Bob", bound }.bound("three"));
console.log(call(describe, user, 1, 2));
console.log(Reflect.ownKeys(user));
`,
      solution: `function bind(fn, context, ...preset) {
  return (...args) => fn.apply(context, [...preset, ...args]);
}

function call(fn, context, ...args) {
  const key = Symbol("fn");
  context[key] = fn;
  try {
    return context[key](...args);
  } finally {
    delete context[key];
  }
}

function describe(a, b) {
  return \`\${this?.name}: \${a} \${b}\`;
}
const user = { name: "Ann" };

const bound = bind(describe, user, "one");
console.log(bound("two"));
console.log({ name: "Bob", bound }.bound("three"));
console.log(call(describe, user, 1, 2));
console.log(Reflect.ownKeys(user));
`,
      expectedOutput: "Ann: one two\nAnn: one three\nAnn: 1 2\n[ 'name' ]\n",
    }),
    jsPractice({
      slug: "debounce-throttle",
      title: L("Practice: debounce and throttle", "Практика: debounce і throttle"),
      starter: `function debounce(fn, ms) {
  return fn;
}

function throttle(fn, ms) {
  return fn;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const box = {
  name: "box",
  save: debounce(function (v) {
    console.log("save", this.name, v);
  }, 30),
};
box.save(1);
box.save(2);
box.save(3);
await wait(80);

const cancelled = debounce(() => console.log("never"), 20);
cancelled();
cancelled.cancel?.();
await wait(50);

const move = throttle((v) => console.log("move", v), 40);
move("a");
move("b");
move("c");
await wait(120);
move("d");
`,
      solution: `function debounce(fn, ms) {
  let timer;
  function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  }
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

function throttle(fn, ms) {
  let waiting = false;
  let last = null;
  return function throttled(...args) {
    if (waiting) {
      last = { self: this, args };
      return;
    }
    waiting = true;
    fn.apply(this, args);
    setTimeout(() => {
      waiting = false;
      if (last) {
        const { self, args: lastArgs } = last;
        last = null;
        throttled.apply(self, lastArgs);
      }
    }, ms);
  };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const box = {
  name: "box",
  save: debounce(function (v) {
    console.log("save", this.name, v);
  }, 30),
};
box.save(1);
box.save(2);
box.save(3);
await wait(80);

const cancelled = debounce(() => console.log("never"), 20);
cancelled();
cancelled.cancel?.();
await wait(50);

const move = throttle((v) => console.log("move", v), 40);
move("a");
move("b");
move("c");
await wait(120);
move("d");
`,
      expectedOutput: "save box 3\nmove a\nmove c\nmove d\n",
    }),
    quiz("this-quiz", L("Quiz: this, call, apply and bind", "Квіз: this, call, apply і bind"), [
      q(
        "detached",
        L("What does this print in strict mode?\n\n```js\nconst obj = { x: 1, get() { return this; } };\nconst get = obj.get;\nconsole.log(get());\n```", "Що це надрукує у строгому режимі?\n\n```js\nconst obj = { x: 1, get() { return this; } };\nconst get = obj.get;\nconsole.log(get());\n```"),
        [
          L("`1`", "`1`"),
          L("`undefined`", "`undefined`"),
          L("`{ x: 1, get: [Function] }`", "`{ x: 1, get: [Function] }`"),
          L("The global object", "Глобальний об'єкт"),
        ],
        "b",
      ),
      q(
        "dot",
        L("What does this print?\n\n```js\nconst a = { n: 1, f() { return this.n; } };\nconst b = { n: 2, f: a.f };\nconsole.log(b.f());\n```", "Що це надрукує?\n\n```js\nconst a = { n: 1, f() { return this.n; } };\nconst b = { n: 2, f: a.f };\nconsole.log(b.f());\n```"),
        [
          L("`1`", "`1`"),
          L("`undefined`", "`undefined`"),
          L("A TypeError", "TypeError"),
          L("`2`", "`2`"),
        ],
        "d",
      ),
      q(
        "arrow-method",
        L("Why shouldn't an object's method be an arrow function?", "Чому метод об'єкта не варто робити стрілковою функцією?"),
        [
          L("Arrows can't have parameters", "Стрілки не можуть мати параметрів"),
          L("Arrows can't be stored in objects", "Стрілки не можна зберігати в об'єктах"),
          L("It runs slower", "Вона працює повільніше"),
          L("It takes `this` from outside", "Вона бере `this` ззовні"),
        ],
        "d",
        L("The arrow takes `this` from the surrounding code, not from the object before the dot", "Стрілка бере `this` з навколишнього коду, а не з об'єкта перед крапкою"),
      ),
      q(
        "bind-twice",
        L("What does this print?\n\n```js\nfunction f() { return this.n; }\nconst g = f.bind({ n: 1 }).bind({ n: 2 });\nconsole.log(g.call({ n: 3 }));\n```", "Що це надрукує?\n\n```js\nfunction f() { return this.n; }\nconst g = f.bind({ n: 1 }).bind({ n: 2 });\nconsole.log(g.call({ n: 3 }));\n```"),
        [
          L("`1`", "`1`"),
          L("`3`", "`3`"),
          L("`2`", "`2`"),
          L("`undefined`", "`undefined`"),
        ],
        "a",
      ),
      q(
        "apply",
        L("What is the difference between `call` and `apply`?", "Яка різниця між `call` і `apply`?"),
        [
          L("`call` is asynchronous", "`call` асинхронний"),
          L("`apply` takes an array", "`apply` приймає масив"),
          L("`apply` returns a new function", "`apply` повертає нову функцію"),
          L("`apply` can't set `this`", "`apply` не може задати `this`"),
        ],
        "b",
        L("`call` takes the arguments one by one, `apply` takes an array", "`call` приймає аргументи поштучно, `apply` — масивом"),
      ),
      q(
        "debounce-use",
        L("You want to send a search request only when the user stops typing. What do you use?", "Треба надсилати пошуковий запит, лише коли користувач припинив вводити. Що взяти?"),
        [
          L("`once`", "`once`"),
          L("`throttle`", "`throttle`"),
          L("`setInterval`", "`setInterval`"),
          L("`debounce`", "`debounce`"),
        ],
        "d",
      ),
      q(
        "nested-fn",
        L("What does this print in strict mode?\n\n```js\nconst o = {\n  n: 7,\n  run() {\n    const inner = () => this.n;\n    return inner();\n  },\n};\nconsole.log(o.run());\n```", "Що це надрукує у строгому режимі?\n\n```js\nconst o = {\n  n: 7,\n  run() {\n    const inner = () => this.n;\n    return inner();\n  },\n};\nconsole.log(o.run());\n```"),
        [
          L("`7`", "`7`"),
          L("A TypeError", "TypeError"),
          L("`null`", "`null`"),
          L("`undefined`", "`undefined`"),
        ],
        "a",
      ),
      q(
        "new-bind",
        L("Which rule for `this` is the strongest for an ordinary function?", "Яке правило `this` найсильніше для звичайної функції?"),
        [
          L("`bind`", "`bind`"),
          L("The object before the dot", "Об'єкт перед крапкою"),
          L("A call with `new`", "Виклик із `new`"),
          L("The default rule", "Правило за замовчуванням"),
        ],
        "c",
      ),
    ]),
  ],
};

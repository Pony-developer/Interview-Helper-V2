import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const metaprogrammingModule: ModuleDef = {
  slug: "metaprogramming",
  title: L("Proxy, Reflect and metaprogramming", "Proxy, Reflect і метапрограмування"),
  slides: [
    lecture("proxy-reflect", L("Proxy and Reflect", "Proxy та Reflect")),
    lecture("eval-globals", L("eval, globalThis and property tricks", "eval, globalThis і фокуси з властивостями")),
    jsPractice({
      slug: "observable",
      title: L("Practice: A reactive object", "Практика: Реактивний об'єкт"),
      starter: `function observable(target, onChange) {
  return target;
}

const state = observable({ count: 0, user: { name: "Ann", tags: ["a"] } }, (path, next, prev) =>
  console.log(\`\${path}: \${prev} -> \${next}\`),
);
state.count = 1;
state.count = 1;
state.user.name = "Bob";
state.user.tags[0] = "z";
delete state.user.name;
delete state.nothing;
console.log(state.user === state.user, state.count);
`,
      solution: `function observable(target, onChange) {
  const proxies = new WeakMap();

  function wrap(obj, prefix) {
    if (proxies.has(obj)) return proxies.get(obj);
    const proxy = new Proxy(obj, {
      get(t, key, receiver) {
        const value = Reflect.get(t, key, receiver);
        if (typeof value === "object" && value !== null) return wrap(value, \`\${prefix}\${String(key)}.\`);
        return value;
      },
      set(t, key, value, receiver) {
        const prev = t[key];
        const ok = Reflect.set(t, key, value, receiver);
        if (ok && !Object.is(prev, value)) onChange(prefix + String(key), value, prev);
        return ok;
      },
      deleteProperty(t, key) {
        const had = Object.hasOwn(t, key);
        const prev = t[key];
        const ok = Reflect.deleteProperty(t, key);
        if (ok && had) onChange(prefix + String(key), undefined, prev);
        return ok;
      },
    });
    proxies.set(obj, proxy);
    return proxy;
  }

  return wrap(target, "");
}

const state = observable({ count: 0, user: { name: "Ann", tags: ["a"] } }, (path, next, prev) =>
  console.log(\`\${path}: \${prev} -> \${next}\`),
);
state.count = 1;
state.count = 1;
state.user.name = "Bob";
state.user.tags[0] = "z";
delete state.user.name;
delete state.nothing;
console.log(state.user === state.user, state.count);
`,
      expectedOutput: "count: 0 -> 1\nuser.name: Ann -> Bob\nuser.tags.0: a -> z\nuser.name: Bob -> undefined\ntrue 1\n",
    }),
    jsPractice({
      slug: "smart-array",
      title: L("Practice: Python-style arrays and read-only views", "Практика: Масиви як у Python і подання лише для читання"),
      starter: `function smart(array) {
  return array;
}

function readonly(obj) {
  return obj;
}

const a = smart(["x", "y", "z"]);
console.log(a[-1], a[-3], a[0], a[-9]);
a[-1] = "end";
a.push("more");
console.log(a.length, a.join("-"), a.map((s) => s.length));

const cfg = readonly({ port: 80, db: { host: "h" } });
console.log(cfg.port, cfg.db.host);
for (const action of [() => (cfg.port = 1), () => (cfg.db.host = "x"), () => delete cfg.port]) {
  try {
    action();
    console.log("changed!");
  } catch (e) {
    console.log(e.name, e.message);
  }
}
`,
      solution: `function smart(array) {
  const fix = (target, key) => {
    const i = typeof key === "string" ? Number(key) : NaN;
    return Number.isInteger(i) && i < 0 ? String(target.length + i) : key;
  };
  return new Proxy(array, {
    get: (t, key, receiver) => Reflect.get(t, fix(t, key), receiver),
    set: (t, key, value, receiver) => Reflect.set(t, fix(t, key), value, receiver),
  });
}

function readonly(obj) {
  const refuse = () => {
    throw new TypeError("read-only");
  };
  return new Proxy(obj, {
    get(t, key, receiver) {
      const value = Reflect.get(t, key, receiver);
      return typeof value === "object" && value !== null ? readonly(value) : value;
    },
    set: refuse,
    deleteProperty: refuse,
    defineProperty: refuse,
  });
}

const a = smart(["x", "y", "z"]);
console.log(a[-1], a[-3], a[0], a[-9]);
a[-1] = "end";
a.push("more");
console.log(a.length, a.join("-"), a.map((s) => s.length));

const cfg = readonly({ port: 80, db: { host: "h" } });
console.log(cfg.port, cfg.db.host);
for (const action of [() => (cfg.port = 1), () => (cfg.db.host = "x"), () => delete cfg.port]) {
  try {
    action();
    console.log("changed!");
  } catch (e) {
    console.log(e.name, e.message);
  }
}
`,
      expectedOutput: "z x x undefined\n4 x-y-end-more [ 1, 1, 3, 4 ]\n80 h\nTypeError read-only\nTypeError read-only\nTypeError read-only\n",
    }),
    quiz("meta-quiz", L("Quiz: Metaprogramming", "Квіз: Метапрограмування"), [
      q(
        "set-true",
        L("Why must the `set` trap return `true`?", "Чому пастка `set` має повернути `true`?"),
        [
          L("It makes the proxy faster", "Так проксі швидший"),
          L("It isn't required", "Це не обов'язково"),
          L("Otherwise strict mode throws a TypeError", "Інакше у строгому режимі буде TypeError"),
          L("Otherwise the value becomes `false`", "Інакше значення стане `false`"),
        ],
        "c",
      ),
      q(
        "receiver",
        L("Why use `Reflect.get(target, key, receiver)` rather than `target[key]`?", "Навіщо писати `Reflect.get(target, key, receiver)`, а не `target[key]`?"),
        [
          L("To avoid copying the object", "Щоб не копіювати об'єкт"),
          L("`target[key]` is forbidden in traps", "`target[key]` у пастках заборонено"),
          L("So that getters get the right `this`", "Щоб гетери отримали правильний `this`"),
          L("To read private fields", "Щоб читати приватні поля"),
        ],
        "c",
      ),
      q(
        "identity",
        L("`const p = new Proxy(o, {})`. What is `p === o`?", "`const p = new Proxy(o, {})`. Чому дорівнює `p === o`?"),
        [
          L("An error", "Помилка"),
          L("Depends on the traps", "Залежить від пасток"),
          L("`true`", "`true`"),
          L("`false`", "`false`"),
        ],
        "d",
      ),
      q(
        "proxy-map",
        L("What happens in `new Proxy(new Map(), {}).set(\"a\", 1)`?", "Що станеться в `new Proxy(new Map(), {}).set(\"a\", 1)`?"),
        [
          L("It returns `undefined`", "Поверне `undefined`"),
          L("The trap `set` is called", "Викличеться пастка `set`"),
          L("A TypeError", "TypeError"),
          L("It works as usual", "Працює як звичайно"),
        ],
        "c",
        L("A TypeError: the method needs a real `Map` as `this`", "TypeError: методу потрібен справжній `Map` як `this`"),
      ),
      q(
        "eval-risk",
        L("Why is `eval` on user input dangerous?", "Чим небезпечний `eval` для вводу користувача?"),
        [
          L("It can't return a value", "Він не може повернути значення"),
          L("A good Content Security Policy blocks it", "Добра Content Security Policy його блокує"),
          L("It only works in old browsers", "Він працює лише у старих браузерах"),
          L("The code runs with all the rights of your page", "Код виконується з усіма правами вашої сторінки"),
        ],
        ["b","d"],
      ),
      q(
        "ownkeys",
        L("Which call shows all own keys, including symbols and non-enumerable ones?", "Який виклик покаже всі власні ключі, зокрема символьні й неперелічувані?"),
        [
          L("`for (const k in obj)`", "`for (const k in obj)`"),
          L("`Reflect.ownKeys(obj)`", "`Reflect.ownKeys(obj)`"),
          L("`Object.keys(obj)`", "`Object.keys(obj)`"),
          L("`Object.entries(obj)`", "`Object.entries(obj)`"),
        ],
        "b",
      ),
    ]),
  ],
};

import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const securityTestingModule: ModuleDef = {
  slug: "security-testing",
  title: L("Security, testing and tooling", "Безпека, тестування та інструменти"),
  slides: [
    lecture("js-security", L("Security of JavaScript code", "Безпека JavaScript-коду")),
    lecture("js-testing", L("Testing JavaScript", "Тестування JavaScript")),
    lecture("js-tooling", L("Debugging and tooling", "Налагодження та інструменти")),
    jsPractice({
      slug: "mini-test",
      title: L("Practice: Your own test framework", "Практика: Власний тестовий фреймворк"),
      starter: `function expect(value) {
  return {};
}

function test(name, fn) {}

async function run() {}

test("toBe", () => {
  expect(2 + 2).toBe(4);
  expect(NaN).toBe(NaN);
  expect({}).not.toBe({});
});
test("toEqual", () => {
  expect({ a: [1, { b: 2 }] }).toEqual({ a: [1, { b: 2 }] });
  expect({ a: 1 }).not.toEqual({ a: 1, b: undefined });
  expect([1, 2]).not.toEqual([2, 1]);
  expect(null).not.toEqual({});
});
test("toThrow", () => {
  expect(() => { throw new Error("no money left"); }).toThrow("money");
  expect(() => 1).not.toThrow("anything");
});
test("must fail", () => expect(1).toBe(2));
test("async must fail", async () => {
  await new Promise((r) => setTimeout(r, 5));
  expect(true).not.toBe(true);
});
await run();
`,
      solution: `function equal(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every((k) => Object.hasOwn(b, k) && equal(a[k], b[k]));
}

function expect(value) {
  const checks = {
    toBe: (x) => Object.is(value, x),
    toEqual: (x) => equal(value, x),
    toThrow: (text) => {
      try {
        value();
      } catch (e) {
        return e.message.includes(text);
      }
      return false;
    },
  };
  const build = (expected) =>
    Object.fromEntries(
      Object.entries(checks).map(([name, check]) => [
        name,
        (arg) => {
          if (check(arg) !== expected) throw new Error(\`\${name} failed\`);
        },
      ]),
    );
  return { ...build(true), not: build(false) };
}

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

async function run() {
  let passed = 0;
  for (const { name, fn } of tests) {
    try {
      await fn();
      passed++;
      console.log("ok", name);
    } catch {
      console.log("FAIL", name);
    }
  }
  console.log(\`\${passed}/\${tests.length}\`);
}

test("toBe", () => {
  expect(2 + 2).toBe(4);
  expect(NaN).toBe(NaN);
  expect({}).not.toBe({});
});
test("toEqual", () => {
  expect({ a: [1, { b: 2 }] }).toEqual({ a: [1, { b: 2 }] });
  expect({ a: 1 }).not.toEqual({ a: 1, b: undefined });
  expect([1, 2]).not.toEqual([2, 1]);
  expect(null).not.toEqual({});
});
test("toThrow", () => {
  expect(() => { throw new Error("no money left"); }).toThrow("money");
  expect(() => 1).not.toThrow("anything");
});
test("must fail", () => expect(1).toBe(2));
test("async must fail", async () => {
  await new Promise((r) => setTimeout(r, 5));
  expect(true).not.toBe(true);
});
await run();
`,
      expectedOutput: "ok toBe\nok toEqual\nok toThrow\nFAIL must fail\nFAIL async must fail\n3/5\n",
    }),
    jsPractice({
      slug: "safe-merge",
      title: L("Practice: A safe deep merge", "Практика: Безпечне глибоке злиття"),
      starter: `function deepMerge(target, source) {
  for (const key in source) {
    if (typeof source[key] === "object" && source[key] !== null) {
      target[key] = deepMerge(target[key] ?? {}, source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

const base = { port: 80, db: { host: "a", user: "u" }, tags: [1, 2, 3] };
const merged = deepMerge(base, { db: { host: "b" }, tags: [9], extra: null });
console.log(merged);
console.log(base.db.host, base.tags, merged.db !== base.db);

const evil = JSON.parse('{"__proto__": {"isAdmin": true}, "constructor": {"prototype": {"hacked": true}}, "ok": 1}');
const result = deepMerge({}, evil);
console.log({}.isAdmin, {}.hacked, Object.keys(result));
`,
      solution: `function isPlain(v) {
  if (typeof v !== "object" || v === null) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

const FORBIDDEN = new Set(["__proto__", "constructor", "prototype"]);

function deepMerge(target, source) {
  const out = { ...target };
  for (const [key, value] of Object.entries(source)) {
    if (FORBIDDEN.has(key)) continue;
    if (isPlain(value)) out[key] = deepMerge(isPlain(out[key]) ? out[key] : {}, value);
    else out[key] = value;
  }
  return out;
}

const base = { port: 80, db: { host: "a", user: "u" }, tags: [1, 2, 3] };
const merged = deepMerge(base, { db: { host: "b" }, tags: [9], extra: null });
console.log(merged);
console.log(base.db.host, base.tags, merged.db !== base.db);

const evil = JSON.parse('{"__proto__": {"isAdmin": true}, "constructor": {"prototype": {"hacked": true}}, "ok": 1}');
const result = deepMerge({}, evil);
console.log({}.isAdmin, {}.hacked, Object.keys(result));
`,
      expectedOutput: "{ port: 80, db: { host: 'b', user: 'u' }, tags: [ 9 ], extra: null }\na [ 1, 2, 3 ] true\nundefined undefined [ 'ok' ]\n",
    }),
    quiz("security-testing-quiz", L("Quiz: Security, testing and tooling", "Квіз: Безпека, тестування та інструменти"), [
      q(
        "xss",
        L("Which line may lead to XSS?", "Який рядок може призвести до XSS?"),
        [
          L("`el.textContent = userComment`", "`el.textContent = userComment`"),
          L("`el.append(userComment)`", "`el.append(userComment)`"),
          L("`el.innerHTML = userComment`", "`el.innerHTML = userComment`"),
          L("`input.value = userComment`", "`input.value = userComment`"),
        ],
        "c",
      ),
      q(
        "csrf",
        L("What is the main protection of cookies against CSRF?", "Що головним чином захищає cookie від CSRF?"),
        [
          L("The `HttpOnly` attribute", "Атрибут `HttpOnly`"),
          L("`localStorage`", "`localStorage`"),
          L("The `SameSite` attribute", "Атрибут `SameSite`"),
          L("A long cookie name", "Довга назва cookie"),
        ],
        "c",
      ),
      q(
        "pollution",
        L("Why is the key `__proto__` in foreign JSON dangerous?", "Чим небезпечний ключ `__proto__` у чужому JSON?"),
        [
          L("It may change all objects", "Може змінити всі об'єкти"),
          L("`JSON.parse` throws an error on it", "`JSON.parse` кидає на ньому помилку"),
          L("It deletes the object", "Він видаляє об'єкт"),
          L("It slows the program down", "Він сповільнює програму"),
        ],
        "a",
        L("A careless merge may change the prototype of all objects", "Необережне злиття може змінити прототип усіх об'єктів"),
      ),
      q(
        "tobe",
        L("Which check passes?", "Яка перевірка пройде?"),
        [
          L("`expect(0.1 + 0.2).toBe(0.3)`", "`expect(0.1 + 0.2).toBe(0.3)`"),
          L("`expect({ a: 1 }).toBe({ a: 1 })`", "`expect({ a: 1 }).toBe({ a: 1 })`"),
          L("`expect([1]).toBe([1])`", "`expect([1]).toBe([1])`"),
          L("`expect({ a: 1 }).toEqual({ a: 1 })`", "`expect({ a: 1 }).toEqual({ a: 1 })`"),
        ],
        "d",
      ),
      q(
        "green-async",
        L("Why can a test of asynchronous code always be green even when the code is broken?", "Чому тест асинхронного коду може завжди бути зеленим, навіть якщо код зламано?"),
        [
          L("Asynchronous code can't be tested", "Асинхронний код не можна тестувати"),
          L("The tests run in the wrong order", "Тести виконуються не в тому порядку"),
          L("`await` is missing", "Бракує `await`"),
          L("`expect` doesn't work with promises", "`expect` не працює з промісами"),
        ],
        "c",
        L("`await` is missing, and the test ends before the check", "Бракує `await`, і тест завершується до перевірки"),
      ),
      q(
        "polyfill",
        L("What is the difference between transpiling and a polyfill?", "Яка різниця між транспіляцією та поліфілом?"),
        [
          L("They are the same", "Це те саме"),
          L("Transpiling rewrites new syntax, a polyfill adds missing functions", "Транспіляція переписує новий синтаксис, поліфіл додає відсутні функції"),
          L("A polyfill rewrites syntax, transpiling adds functions", "Поліфіл переписує синтаксис, транспіляція додає функції"),
          L("A polyfill works only in Node", "Поліфіл працює лише в Node"),
        ],
        "b",
      ),
      q(
        "secrets",
        L("May a secret API key be kept in frontend code?", "Чи можна тримати секретний ключ API у коді фронтенду?"),
        [
          L("Yes, in a `const`", "Так, у `const`"),
          L("Yes, in `localStorage`", "Так, у `localStorage`"),
          L("No", "Ні"),
          L("Yes, if the code is minified", "Так, якщо код мініфіковано"),
        ],
        "c",
        L("No: all code sent to a browser is visible to the user", "Ні: увесь код, надісланий браузеру, видно користувачеві"),
      ),
    ]),
  ],
};

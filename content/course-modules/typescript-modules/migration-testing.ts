import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const migrationTestingModule: ModuleDef = {
  slug: "migration-testing",
  title: L("Migrating JavaScript and testing TypeScript", "Міграція з JavaScript і тестування TypeScript"),
  slides: [
    lecture("js-to-ts", L("From JavaScript to TypeScript, one file at a time", "З JavaScript на TypeScript, файл за файлом")),
    lecture("testing-typescript", L("Testing TypeScript: unit tests, typed mocks and type tests", "Тестування TypeScript: модульні тести, типізовані моки та тести типів")),
    tsPractice({
      slug: "mini-test-runner",
      title: L("Practice: A tiny typed test runner", "Практика: Крихітний типізований тест-ранер"),
      starter: `type TestFn = () => void | Promise<void>;

type Matchers<T> = {
  toBe(expected: T): void;
  toEqual(expected: T): void;
  toThrow(fragment?: string): void;
};

type Mock<Args extends unknown[], R> = ((...args: Args) => R) & { calls: Args[] };

const tests: { name: string; fn: TestFn }[] = [];
const test = (name: string, fn: TestFn) => void tests.push({ name, fn });

function expect<T>(actual: T): Matchers<T> & { not: Matchers<T> } {
  const nothing: Matchers<T> = { toBe() {}, toEqual() {}, toThrow() {} };
  return { ...nothing, not: nothing };
}

function fn<Args extends unknown[], R>(impl: (...args: Args) => R): Mock<Args, R> {
  return Object.assign(impl, { calls: [] as Args[] });
}

async function run(): Promise<void> {
  for (const { name } of tests) console.log(\`? \${name}\`);
}

// The code under test
function withVat(net: number): number {
  if (net < 0) throw new RangeError("net price can't be negative");
  return Math.round(net * 120) / 100;
}
const fullName = (p: { first: string; last: string }) => \`\${p.last}, \${p.first}\`;

test("adds VAT", () => expect(withVat(100)).toBe(120));
test("formats a name", () => expect(fullName({ first: "Ann", last: "Lee" })).toEqual("Lee, Ann"));
test("compares deeply", () => expect({ tags: ["vip", "b2b"] }).toEqual({ tags: ["vip", "b2b"] }));
test("toBe is identity", () => expect({ id: 1 }).toBe({ id: 1 }));
test("loads a user", async () => {
  const load = fn(async (id: string) => ({ id, name: "Ann" }));
  const user = await load("7");
  expect(user.name).toBe("Ann");
  expect(load.calls).toEqual([["7"]]);
});
test("rejects a negative price", () => expect(() => withVat(-1)).toThrow("negative"));
test("wrong message", () => expect(() => withVat(-1)).toThrow("zero"));
test("not", () => expect(withVat(10)).not.toBe(10));
test("not, failing", () => expect([1, 2]).not.toEqual([1, 2]));
await run();
`,
      solution: `type TestFn = () => void | Promise<void>;

type Matchers<T> = {
  toBe(expected: T): void;
  toEqual(expected: T): void;
  toThrow(fragment?: string): void;
};

type Mock<Args extends unknown[], R> = ((...args: Args) => R) & { calls: Args[] };

const tests: { name: string; fn: TestFn }[] = [];
const test = (name: string, fn: TestFn) => void tests.push({ name, fn });

const show = (value: unknown) => (typeof value === "function" ? "function" : JSON.stringify(value));

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
}

function matchers<T>(actual: T, negate: boolean): Matchers<T> {
  const check = (pass: boolean, message: string) => {
    if (pass === negate) throw new Error(negate ? message.replace(" to ", " not to ") : message);
  };
  return {
    toBe: (expected) => check(Object.is(actual, expected), \`expected \${show(actual)} to be \${show(expected)}\`),
    toEqual: (expected) => check(deepEqual(actual, expected), \`expected \${show(actual)} to equal \${show(expected)}\`),
    toThrow(fragment) {
      if (typeof actual !== "function") throw new Error("toThrow needs a function");
      let thrown: unknown;
      let threw = false;
      try {
        actual();
      } catch (error) {
        threw = true;
        thrown = error;
      }
      const message = thrown instanceof Error ? thrown.message : String(thrown);
      const pass = threw && (fragment === undefined || message.includes(fragment));
      check(pass, threw ? \`expected error "\${message}" to include "\${fragment}"\` : "expected function to throw");
    },
  };
}

function expect<T>(actual: T): Matchers<T> & { not: Matchers<T> } {
  return { ...matchers(actual, false), not: matchers(actual, true) };
}

function fn<Args extends unknown[], R>(impl: (...args: Args) => R): Mock<Args, R> {
  const mock = (...args: Args): R => {
    mock.calls.push(args);
    return impl(...args);
  };
  mock.calls = [] as Args[];
  return mock;
}

async function run(): Promise<void> {
  let passed = 0;
  let failed = 0;
  for (const { name, fn } of tests) {
    try {
      await fn();
      passed++;
      console.log(\`✓ \${name}\`);
    } catch (error) {
      failed++;
      console.log(\`✗ \${name}: \${error instanceof Error ? error.message : String(error)}\`);
    }
  }
  console.log(\`\${passed} passed, \${failed} failed\`);
}

// The code under test
function withVat(net: number): number {
  if (net < 0) throw new RangeError("net price can't be negative");
  return Math.round(net * 120) / 100;
}
const fullName = (p: { first: string; last: string }) => \`\${p.last}, \${p.first}\`;

test("adds VAT", () => expect(withVat(100)).toBe(120));
test("formats a name", () => expect(fullName({ first: "Ann", last: "Lee" })).toEqual("Lee, Ann"));
test("compares deeply", () => expect({ tags: ["vip", "b2b"] }).toEqual({ tags: ["vip", "b2b"] }));
test("toBe is identity", () => expect({ id: 1 }).toBe({ id: 1 }));
test("loads a user", async () => {
  const load = fn(async (id: string) => ({ id, name: "Ann" }));
  const user = await load("7");
  expect(user.name).toBe("Ann");
  expect(load.calls).toEqual([["7"]]);
});
test("rejects a negative price", () => expect(() => withVat(-1)).toThrow("negative"));
test("wrong message", () => expect(() => withVat(-1)).toThrow("zero"));
test("not", () => expect(withVat(10)).not.toBe(10));
test("not, failing", () => expect([1, 2]).not.toEqual([1, 2]));
await run();
`,
      expectedOutput: "✓ adds VAT\n✓ formats a name\n✓ compares deeply\n✗ toBe is identity: expected {\"id\":1} to be {\"id\":1}\n✓ loads a user\n✓ rejects a negative price\n✗ wrong message: expected error \"net price can't be negative\" to include \"zero\"\n✓ not\n✗ not, failing: expected [1,2] not to equal [1,2]\n6 passed, 3 failed\n",
    }),
    quiz("migration-testing-quiz", L("Quiz: Migration and testing", "Квіз: Міграція та тестування"), [
      q(
        "ts-check",
        L("What does `// @ts-check` at the top of a `.js` file do?", "Що робить `// @ts-check` на початку файлу `.js`?"),
        [
          L("Converts the file to TypeScript", "Перетворює файл на TypeScript"),
          L("Type-checks that JavaScript file", "Перевіряє типи в цьому JS-файлі"),
          L("Runs the file's tests", "Запускає тести файлу"),
          L("Nothing unless the file is renamed", "Нічого, доки файл не перейменовано"),
        ],
        "b",
        L("Type-checks that JavaScript file, using inference and JSDoc annotations", "Перевіряє типи в цьому JavaScript-файлі, використовуючи виведення та JSDoc-анотації"),
      ),
      q(
        "jsdoc",
        L("In a checked `.js` file, which comment above `const load = async (id) => { ... }` gives it the type `(id: string) => Promise<User>`?", "Який коментар над `const load = async (id) => { ... }` у перевірюваному файлі `.js` дає їй тип `(id: string) => Promise<User>`?"),
        [
          L("`/** @type {(id: string) => Promise<User>} */`", "`/** @type {(id: string) => Promise<User>} */`"),
          L("`// id: string, returns Promise<User>`", "`// id: string, returns Promise<User>`"),
          L("`/* @type string -> Promise<User> */`", "`/* @type string -> Promise<User> */`"),
          L("JSDoc can't describe promises", "JSDoc не вміє описувати проміси"),
        ],
        "a",
      ),
      q(
        "expect-error",
        L("Why prefer `// @ts-expect-error` to `// @ts-ignore`?", "Чому `// @ts-expect-error` кращий за `// @ts-ignore`?"),
        [
          L("It hides more errors", "Він приховує більше помилок"),
          L("It complains once it isn't needed", "Він скаржиться, коли вже не потрібен"),
          L("It works in JavaScript files only", "Він працює лише у файлах JavaScript"),
          L("It's faster to compile", "Він швидше компілюється"),
        ],
        "b",
        L("It reports an error itself when the line below no longer has one, so stale suppressions get removed", "Він сам повідомляє про помилку, коли рядок нижче вже без помилки, тож застарілі приглушення прибирають"),
      ),
      q(
        "vitest-types",
        L("Your Vitest suite is green, but `tsc --noEmit` fails. How is that possible?", "Набір тестів Vitest зелений, а `tsc --noEmit` падає. Як таке можливо?"),
        [
          L("It isn't: Vitest type-checks every file", "Неможливо: Vitest перевіряє типи кожного файлу"),
          L("Vitest strips types without checking them", "Vitest стирає типи, не перевіряючи їх"),
          L("`tsc` is checking a different TypeScript version", "`tsc` перевіряє іншу версію TypeScript"),
          L("Tests don't import the source files", "Тести не імпортують вихідні файли"),
        ],
        "b",
        L("Vitest strips the types and runs the JavaScript without type checking, so CI needs both steps", "Vitest стирає типи й запускає JavaScript без перевірки типів, тож CI потрібні обидва кроки"),
      ),
      q(
        "typed-mock",
        L("What do you gain from `vi.fn<(id: string) => Promise<User>>()` over a bare `vi.fn()`?", "Що дає `vi.fn<(id: string) => Promise<User>>()` порівняно з простим `vi.fn()`?"),
        [
          L("The mock runs faster", "Мок працює швидше"),
          L("The mock's signature is checked", "Перевірку сигнатури мока"),
          L("The mock is reset automatically", "Мок скидається автоматично"),
          L("Nothing", "Нічого"),
        ],
        "b",
        L("`mockResolvedValue`, `mock.calls` and the places you pass the mock are checked against the real signature", "`mockResolvedValue`, `mock.calls` і місця, куди ви передаєте мок, перевіряються на відповідність справжній сигнатурі"),
      ),
      q(
        "type-test",
        L("Which of these test the types themselves, not the run-time behaviour? Choose all that apply.", "Які з цих способів перевіряють самі типи, а не поведінку під час виконання? Оберіть усі."),
        [
          L("`expectTypeOf(parse(\"1\")).toEqualTypeOf<number>()` checked by `vitest --typecheck`", "`expectTypeOf(parse(\"1\")).toEqualTypeOf<number>()`, перевірене через `vitest --typecheck`"),
          L("A line under `// @ts-expect-error` that must not compile, checked by `tsc`", "Рядок під `// @ts-expect-error`, який не має компілюватися, перевірений через `tsc`"),
          L("`expect(typeof parse(\"1\")).toBe(\"number\")`", "`expect(typeof parse(\"1\")).toBe(\"number\")`"),
          L("A `tsd` test file", "Тестовий файл `tsd`"),
        ],
        ["a", "b", "d"],
      ),
    ]),
  ],
};

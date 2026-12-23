import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const typescriptBridgeModule: ModuleDef = {
  slug: "typescript-bridge",
  title: L("From JavaScript to TypeScript", "Від JavaScript до TypeScript"),
  slides: [
    lecture("ts-first-steps", L("TypeScript in one lecture", "TypeScript за одну лекцію")),
    lecture("ts-narrowing-generics", L("Narrowing, unions and generics", "Звуження, об'єднання та узагальнення")),
    jsPractice({
      slug: "mini-schema",
      title: L("Practice: A data validator", "Практика: Перевірка даних"),
      starter: `const s = {
  string: () => ({ parse: (value) => ({ ok: true, value }), optional() { return this; } }),
  number: () => s.string(),
  boolean: () => s.string(),
  array: (item) => s.string(),
  object: (fields) => s.string(),
};

const User = s.object({
  name: s.string(),
  age: s.number().optional(),
  tags: s.array(s.string()),
  address: s.object({ city: s.string(), main: s.boolean() }),
});

console.log(User.parse({ name: "Ann", tags: ["a"], address: { city: "Lviv", main: true }, hack: 1 }));
console.log(User.parse({ name: 5, age: "30", tags: ["a", 2, null], address: { city: "Lviv" } }).errors);
console.log(User.parse(null).errors, s.number().parse(NaN).errors);
console.log(s.array(s.number().optional()).parse([1, undefined]));
`,
      solution: `function schema(check) {
  return {
    check,
    parse(value) {
      const errors = [];
      const result = check(value, "", errors);
      return errors.length ? { ok: false, errors } : { ok: true, value: result };
    },
    optional: () => schema((value, path, errors) => (value === undefined ? undefined : check(value, path, errors))),
  };
}

const fail = (errors, path, expected) => void errors.push(\`\${path || "value"}: expected \${expected}\`);

const primitive = (type) => () =>
  schema((value, path, errors) => {
    if (typeof value !== type || Number.isNaN(value)) fail(errors, path, type);
    return value;
  });

const s = {
  string: primitive("string"),
  number: primitive("number"),
  boolean: primitive("boolean"),
  array: (item) =>
    schema((value, path, errors) => {
      if (!Array.isArray(value)) return fail(errors, path, "array");
      return value.map((x, i) => item.check(x, \`\${path || "value"}[\${i}]\`, errors));
    }),
  object: (fields) =>
    schema((value, path, errors) => {
      if (typeof value !== "object" || value === null || Array.isArray(value)) return fail(errors, path, "object");
      const out = {};
      for (const [key, field] of Object.entries(fields)) {
        const result = field.check(value[key], path ? \`\${path}.\${key}\` : key, errors);
        if (result !== undefined) out[key] = result;
      }
      return out;
    }),
};

const User = s.object({
  name: s.string(),
  age: s.number().optional(),
  tags: s.array(s.string()),
  address: s.object({ city: s.string(), main: s.boolean() }),
});

console.log(User.parse({ name: "Ann", tags: ["a"], address: { city: "Lviv", main: true }, hack: 1 }));
console.log(User.parse({ name: 5, age: "30", tags: ["a", 2, null], address: { city: "Lviv" } }).errors);
console.log(User.parse(null).errors, s.number().parse(NaN).errors);
console.log(s.array(s.number().optional()).parse([1, undefined]));
`,
      expectedOutput: "{\n  ok: true,\n  value: { name: 'Ann', tags: [ 'a' ], address: { city: 'Lviv', main: true } }\n}\n[\n  'name: expected string',\n  'age: expected number',\n  'tags[1]: expected string',\n  'tags[2]: expected string',\n  'address.main: expected boolean'\n]\n[ 'value: expected object' ] [ 'value: expected number' ]\n{ ok: true, value: [ 1, undefined ] }\n",
    }),
    jsPractice({
      slug: "variants",
      title: L("Practice: One field decides", "Практика: Вирішує одне поле"),
      starter: `function view(state) {
  return "Loading...";
}

function next(state, event) {
  return state;
}

let state = { status: "loading" };
const send = (event) => {
  const before = state;
  state = next(state, event);
  console.log(event.type.padEnd(6), "->", view(state), state === before ? "(same)" : "");
};
send({ type: "failed", message: "no network" });
send({ type: "loaded", items: ["late"] });
send({ type: "retry" });
send({ type: "failed", message: "no network" });
send({ type: "retry" });
send({ type: "failed", message: "server is down" });
send({ type: "retry" });
console.log(view(next({ status: "loading" }, { type: "loaded", items: ["tea", "bun"] })));
console.log(view(next({ status: "loading" }, { type: "loaded", items: [] })));
try {
  view({ status: "sleeping" });
} catch (e) {
  console.log(e.message);
}
`,
      solution: `function view(state) {
  switch (state.status) {
    case "loading":
      return "Loading...";
    case "error":
      return \`Error: \${state.message}\${state.retries >= 3 ? " (gave up)" : ""}\`;
    case "ready":
      return state.items.length ? state.items.join(", ") : "Nothing here";
    default:
      throw new Error(\`Unknown status: \${state.status}\`);
  }
}

function next(state, event) {
  if (state.status === "loading" && event.type === "loaded") {
    return { status: "ready", items: event.items };
  }
  if (state.status === "loading" && event.type === "failed") {
    return { status: "error", message: event.message, retries: (state.retries ?? 0) + 1 };
  }
  if (state.status === "error" && event.type === "retry" && state.retries < 3) {
    return { status: "loading", retries: state.retries };
  }
  return state;
}

let state = { status: "loading" };
const send = (event) => {
  const before = state;
  state = next(state, event);
  console.log(event.type.padEnd(6), "->", view(state), state === before ? "(same)" : "");
};
send({ type: "failed", message: "no network" });
send({ type: "loaded", items: ["late"] });
send({ type: "retry" });
send({ type: "failed", message: "no network" });
send({ type: "retry" });
send({ type: "failed", message: "server is down" });
send({ type: "retry" });
console.log(view(next({ status: "loading" }, { type: "loaded", items: ["tea", "bun"] })));
console.log(view(next({ status: "loading" }, { type: "loaded", items: [] })));
try {
  view({ status: "sleeping" });
} catch (e) {
  console.log(e.message);
}
`,
      expectedOutput: "failed -> Error: no network \nloaded -> Error: no network (same)\nretry  -> Loading... \nfailed -> Error: no network \nretry  -> Loading... \nfailed -> Error: server is down (gave up) \nretry  -> Error: server is down (gave up) (same)\ntea, bun\nNothing here\nUnknown status: sleeping\n",
    }),
    quiz("typescript-quiz", L("Quiz: TypeScript", "Квіз: TypeScript"), [
      q(
        "erase",
        L("What happens to types when a TypeScript program runs?", "Що стається з типами, коли програма на TypeScript виконується?"),
        [
          L("They are checked on every call", "Вони перевіряються під час кожного виклику"),
          L("They no longer exist", "Їх уже немає"),
          L("They become comments", "Вони стають коментарями"),
          L("They slow the program down", "Вони сповільнюють програму"),
        ],
        "b",
        L("They no longer exist: the compiler has erased them", "Їх уже немає: компілятор їх стер"),
      ),
      q(
        "as-cast",
        L("What does `const user = (await res.json()) as User` guarantee?", "Що гарантує `const user = (await res.json()) as User`?"),
        [
          L("A wrong form throws an error", "Хибна форма кине помилку"),
          L("The data has the form of `User`", "Дані мають форму `User`"),
          L("Extra fields are removed", "Зайві поля буде вилучено"),
          L("Nothing: the data isn't checked", "Нічого: дані не перевіряються"),
        ],
        "d",
      ),
      q(
        "unknown-any",
        L("How does `unknown` differ from `any`?", "Чим `unknown` відрізняється від `any`?"),
        [
          L("They are the same", "Нічим"),
          L("`any` is stricter", "`any` суворіший"),
          L("`unknown` must be checked first", "`unknown` треба перевірити"),
          L("`unknown` accepts only objects", "`unknown` приймає лише об'єкти"),
        ],
        "c",
        L("Before using `unknown`, you have to check the type", "Перед використанням `unknown` треба перевірити тип"),
      ),
      q(
        "union-field",
        L("What is a discriminated union?", "Що таке розмічене об'єднання?"),
        [
          L("Merging two objects", "Злиття двох об'єктів"),
          L("Variants with a common tag field", "Варіанти з полем-міткою"),
          L("A class with several parents", "Клас із кількома батьками"),
          L("A union of numbers and strings", "Об'єднання чисел і рядків"),
        ],
        "b",
        L("Variants of objects told apart by a common field", "Варіанти об'єктів, які розрізняє спільне поле"),
      ),
      q(
        "generic",
        L("What will be the type of the result of `first<T>(list: T[]): T | undefined` for `[\"a\"]`?", "Який тип результату `first<T>(list: T[]): T | undefined` для `[\"a\"]`?"),
        [
          L("`any`", "`any`"),
          L("`string | undefined`", "`string | undefined`"),
          L("`string[]`", "`string[]`"),
          L("`T`", "`T`"),
        ],
        "b",
      ),
      q(
        "structural",
        L("A function expects `{ name: string }`. Which variable will it accept?", "Функція чекає `{ name: string }`. Яку змінну вона прийме?"),
        [
          L("A string", "Рядок"),
          L("One with `name: string` and more", "З `name: string` і ще чимось"),
          L("One with the field `title: string`", "З полем `title: string`"),
          L("Only an instance of a class `Named`", "Лише екземпляр класу `Named`"),
        ],
        "b",
        L("One with the fields `name: string` and `age: number`", "З полями `name: string` і `age: number`"),
      ),
    ]),
  ],
};

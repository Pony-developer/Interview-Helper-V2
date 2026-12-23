import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const typeOperatorsModule: ModuleDef = {
  slug: "type-operators",
  title: L("Types from types", "Типи з типів"),
  slides: [
    lecture("keyof-typeof", L("keyof, typeof, indexed access and as const", "keyof, typeof, індексований доступ і as const")),
    lecture("mapped-template", L("Mapped types and template literal types", "Відображені типи та шаблонні літеральні типи")),
    tsPractice({
      slug: "form-helpers",
      title: L("Practice: Form helpers from one type", "Практика: Помічники форми з одного типу"),
      starter: `type Contact = { firstName: string; lastName: string; email: string; age: number };

type Getters<T> = { [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K] };
type Rules<T> = { [K in keyof T]?: (value: T[K]) => string | null };
type Errors<T> = { [K in keyof T]?: string };

const EVENTS = ["create", "update", "delete"] as const;
type EventName = (typeof EVENTS)[number];
type HandlerName = \`on\${Capitalize<EventName>}\`;

function makeGetters<T extends object>(obj: T): Getters<T> {
  return {} as Getters<T>;
}

function validate<T extends object>(value: T, rules: Rules<T>): Errors<T> {
  return {};
}

function handlerName(event: EventName): HandlerName {
  return "onCreate";
}

const ann: Contact = { firstName: "Ann", lastName: "Lee", email: "ann@contoso.com", age: 34 };
const getters = makeGetters(ann);
console.log(Object.keys(getters));
console.log(getters.getFirstName(), getters.getAge());

const rules: Rules<Contact> = {
  firstName: (v) => (v.trim() ? null : "is required"),
  email: (v) => (v.includes("@") ? null : "is not an email"),
  age: (v) => (v >= 18 ? null : "must be 18 or older"),
};
console.log(validate(ann, rules));
console.log(validate({ firstName: " ", lastName: "", email: "bob.contoso.com", age: 16 }, rules));
console.log(EVENTS.map(handlerName));
`,
      solution: `type Contact = { firstName: string; lastName: string; email: string; age: number };

type Getters<T> = { [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K] };
type Rules<T> = { [K in keyof T]?: (value: T[K]) => string | null };
type Errors<T> = { [K in keyof T]?: string };

const EVENTS = ["create", "update", "delete"] as const;
type EventName = (typeof EVENTS)[number];
type HandlerName = \`on\${Capitalize<EventName>}\`;

const capitalize = <S extends string>(s: S) => (s.charAt(0).toUpperCase() + s.slice(1)) as Capitalize<S>;

function makeGetters<T extends object>(obj: T): Getters<T> {
  const getters: Record<string, () => unknown> = {};
  for (const key of Object.keys(obj) as (keyof T & string)[]) {
    getters[\`get\${capitalize(key)}\`] = () => obj[key];
  }
  return getters as Getters<T>;
}

function validate<T extends object>(value: T, rules: Rules<T>): Errors<T> {
  const errors: Errors<T> = {};
  for (const key of Object.keys(rules) as (keyof T)[]) {
    const message = rules[key]?.(value[key]);
    if (message) errors[key] = \`\${String(key)} \${message}\`;
  }
  return errors;
}

function handlerName(event: EventName): HandlerName {
  return \`on\${capitalize(event)}\`;
}

const ann: Contact = { firstName: "Ann", lastName: "Lee", email: "ann@contoso.com", age: 34 };
const getters = makeGetters(ann);
console.log(Object.keys(getters));
console.log(getters.getFirstName(), getters.getAge());

const rules: Rules<Contact> = {
  firstName: (v) => (v.trim() ? null : "is required"),
  email: (v) => (v.includes("@") ? null : "is not an email"),
  age: (v) => (v >= 18 ? null : "must be 18 or older"),
};
console.log(validate(ann, rules));
console.log(validate({ firstName: " ", lastName: "", email: "bob.contoso.com", age: 16 }, rules));
console.log(EVENTS.map(handlerName));
`,
      expectedOutput: "[ 'getFirstName', 'getLastName', 'getEmail', 'getAge' ]\nAnn 34\n{}\n{\n  firstName: 'firstName is required',\n  email: 'email is not an email',\n  age: 'age must be 18 or older'\n}\n[ 'onCreate', 'onUpdate', 'onDelete' ]\n",
    }),
    quiz("type-operators-quiz", L("Quiz: Types from types", "Квіз: Типи з типів"), [
      q(
        "typeof-type",
        L("`const config = { retries: 3, url: \"/api\" }`. What is `typeof config` in a type position?", "`const config = { retries: 3, url: \"/api\" }`. Чим є `typeof config` у позиції типу?"),
        [
          L("`\"object\"`", "`\"object\"`"),
          L("`{ retries: number; url: string }`", "`{ retries: number; url: string }`"),
          L("`{ retries: 3; url: \"/api\" }`", "`{ retries: 3; url: \"/api\" }`"),
          L("`object`", "`object`"),
        ],
        "b",
      ),
      q(
        "as-const",
        L("What does `as const` do to `const roles = [\"admin\", \"user\"] as const`?", "Що робить `as const` з `const roles = [\"admin\", \"user\"] as const`?"),
        [
          L("Freezes the array at run time", "Заморожує масив під час виконання"),
          L("Makes it a readonly tuple", "Робить його readonly-кортежем"),
          L("Converts it into an enum", "Перетворює його на enum"),
          L("Nothing: it's already `const`", "Нічого: він уже `const`"),
        ],
        "b",
        L("Gives it the type `readonly [\"admin\", \"user\"]`", "Дає йому тип `readonly [\"admin\", \"user\"]`"),
      ),
      q(
        "indexed-number",
        L("For that `roles`, what is `(typeof roles)[number]`?", "Для того самого `roles` чим є `(typeof roles)[number]`?"),
        [
          L("`number`", "`number`"),
          L("`string`", "`string`"),
          L("`\"admin\" | \"user\"`", "`\"admin\" | \"user\"`"),
          L("`readonly string[]`", "`readonly string[]`"),
        ],
        "c",
      ),
      q(
        "mapped",
        L("What is `{ [K in keyof T]?: T[K] }`?", "Що таке `{ [K in keyof T]?: T[K] }`?"),
        [
          L("The same as `Partial<T>`", "Те саме, що `Partial<T>`"),
          L("An array of the keys of `T`", "Масив ключів `T`"),
          L("`T` with every property readonly", "`T` з усіма readonly-властивостями"),
          L("An error", "Помилка"),
        ],
        "a",
        L("`T` with every property optional, like `Partial<T>`", "`T` з усіма необов'язковими властивостями, як `Partial<T>`"),
      ),
      q(
        "minus-modifier",
        L("What does `-readonly` do in `{ -readonly [K in keyof T]: T[K] }`?", "Що робить `-readonly` у `{ -readonly [K in keyof T]: T[K] }`?"),
        [
          L("Removes the properties that were readonly", "Вилучає властивості, які були readonly"),
          L("Removes the readonly modifier from every property", "Знімає модифікатор readonly з кожної властивості"),
          L("Makes every property readonly", "Робить кожну властивість readonly"),
          L("It's a syntax error", "Це синтаксична помилка"),
        ],
        "b",
      ),
      q(
        "template",
        L("`type Size = \"sm\" | \"lg\"` and `` type Cls = `btn-${Size}` ``. What is `Cls`?", "`type Size = \"sm\" | \"lg\"` і `` type Cls = `btn-${Size}` ``. Чим є `Cls`?"),
        [
          L("`string`", "`string`"),
          L("`\"btn-sm\" | \"btn-lg\"`", "`\"btn-sm\" | \"btn-lg\"`"),
          L("`\"btn-${Size}\"`", "`\"btn-${Size}\"`"),
          L("`\"btn-sm-lg\"`", "`\"btn-sm-lg\"`"),
        ],
        "b",
      ),
    ]),
  ],
};

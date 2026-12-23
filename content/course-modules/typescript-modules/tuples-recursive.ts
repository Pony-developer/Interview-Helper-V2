import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const tuplesRecursiveModule: ModuleDef = {
  slug: "tuples-recursive",
  title: L("Tuples and recursive types", "Кортежі та рекурсивні типи"),
  slides: [
    lecture("tuples-variadic", L("Tuples, variadic tuple types and rest elements", "Кортежі, варіативні кортежні типи та rest-елементи")),
    lecture("recursive-types", L("Recursive types and type-level programming", "Рекурсивні типи та програмування на рівні типів")),
    tsPractice({
      slug: "typed-paths",
      title: L("Practice: Deep paths into a settings object", "Практика: Глибокі шляхи в об'єкт налаштувань"),
      starter: `type Paths<T> = T extends object
  ? { [K in keyof T & string]: K | \`\${K}.\${Paths<T[K]>}\` }[keyof T & string]
  : never;

type PathValue<T, P extends string> = P extends \`\${infer K}.\${infer Rest}\`
  ? K extends keyof T
    ? PathValue<T[K], Rest>
    : never
  : P extends keyof T
    ? T[P]
    : never;

type Settings = {
  theme: { mode: "light" | "dark"; accent: string };
  grid: { pageSize: number; columns: { name: boolean; email: boolean } };
  locale: string;
};

function getPath<T, P extends Paths<T>>(obj: T, path: P): PathValue<T, P> {
  return undefined as PathValue<T, P>;
}

function setPath<T, P extends Paths<T>>(obj: T, path: P, value: PathValue<T, P>): T {
  return obj;
}

function leafPaths(obj: object): string[] {
  return [];
}

function prepend<H, T extends readonly unknown[]>(head: H, items: T): [H, ...T] {
  return [head] as unknown as [H, ...T];
}

function tail<T extends readonly unknown[]>(items: readonly [unknown, ...T]): T {
  return items as unknown as T;
}

const settings: Settings = {
  theme: { mode: "light", accent: "#0f6cbd" },
  grid: { pageSize: 25, columns: { name: true, email: true } },
  locale: "uk-UA",
};

console.log(getPath(settings, "theme.mode"));
console.log(getPath(settings, "grid.columns"));
const next = setPath(settings, "grid.pageSize", 50);
console.log(next.grid.pageSize, settings.grid.pageSize);
console.log(next.theme === settings.theme, next.grid === settings.grid);
console.log(getPath(setPath(settings, "grid.columns.email", false), "grid.columns"));
console.log(leafPaths(settings));
const row = prepend("A-1", [25, true] as [number, boolean]);
console.log(row, tail(row));
`,
      solution: `type Paths<T> = T extends object
  ? { [K in keyof T & string]: K | \`\${K}.\${Paths<T[K]>}\` }[keyof T & string]
  : never;

type PathValue<T, P extends string> = P extends \`\${infer K}.\${infer Rest}\`
  ? K extends keyof T
    ? PathValue<T[K], Rest>
    : never
  : P extends keyof T
    ? T[P]
    : never;

type Settings = {
  theme: { mode: "light" | "dark"; accent: string };
  grid: { pageSize: number; columns: { name: boolean; email: boolean } };
  locale: string;
};

function getPath<T, P extends Paths<T>>(obj: T, path: P): PathValue<T, P> {
  let value: unknown = obj;
  for (const key of path.split(".")) value = (value as Record<string, unknown>)[key];
  return value as PathValue<T, P>;
}

function setIn(obj: Record<string, unknown>, keys: string[], value: unknown): Record<string, unknown> {
  const [head, ...rest] = keys;
  const next = rest.length === 0 ? value : setIn(obj[head] as Record<string, unknown>, rest, value);
  return { ...obj, [head]: next };
}

function setPath<T, P extends Paths<T>>(obj: T, path: P, value: PathValue<T, P>): T {
  return setIn(obj as Record<string, unknown>, path.split("."), value) as T;
}

function leafPaths(obj: object, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? \`\${prefix}.\${key}\` : key;
    return value !== null && typeof value === "object" && !Array.isArray(value) ? leafPaths(value, path) : [path];
  });
}

function tail<T extends readonly unknown[]>(items: readonly [unknown, ...T]): T {
  return items.slice(1) as unknown as T;
}

function prepend<H, T extends readonly unknown[]>(head: H, items: T): [H, ...T] {
  return [head, ...items];
}

const settings: Settings = {
  theme: { mode: "light", accent: "#0f6cbd" },
  grid: { pageSize: 25, columns: { name: true, email: true } },
  locale: "uk-UA",
};

console.log(getPath(settings, "theme.mode"));
console.log(getPath(settings, "grid.columns"));
const next = setPath(settings, "grid.pageSize", 50);
console.log(next.grid.pageSize, settings.grid.pageSize);
console.log(next.theme === settings.theme, next.grid === settings.grid);
console.log(getPath(setPath(settings, "grid.columns.email", false), "grid.columns"));
console.log(leafPaths(settings));
const row = prepend("A-1", [25, true] as [number, boolean]);
console.log(row, tail(row));
`,
      expectedOutput: "light\n{ name: true, email: true }\n50 25\ntrue false\n{ name: true, email: false }\n[\n  'theme.mode',\n  'theme.accent',\n  'grid.pageSize',\n  'grid.columns.name',\n  'grid.columns.email',\n  'locale'\n]\n[ 'A-1', 25, true ] [ 25, true ]\n",
    }),
    quiz("tuples-recursive-quiz", L("Quiz: Tuples and recursive types", "Квіз: Кортежі та рекурсивні типи"), [
      q(
        "tuple-length",
        L("`type Row = [id: string, qty: number, note?: string]`. What is `Row[\"length\"]`?", "`type Row = [id: string, qty: number, note?: string]`. Чим є `Row[\"length\"]`?"),
        [
          L("`number`", "`number`"),
          L("`3`", "`3`"),
          L("`2 | 3`", "`2 | 3`"),
          L("`2`", "`2`"),
        ],
        "c",
      ),
      q(
        "labels",
        L("What do the labels in `[id: string, qty: number]` change?", "Що змінюють мітки в `[id: string, qty: number]`?"),
        [
          L("Nothing in type checking", "Нічого в перевірці типів"),
          L("They turn the tuple into an object with properties `id` and `qty`", "Вони перетворюють кортеж на об'єкт із властивостями `id` і `qty`"),
          L("They make the elements readonly", "Вони роблять елементи readonly"),
          L("They are kept in the JavaScript output", "Вони зберігаються в JavaScript-коді на виході"),
        ],
        "a",
        L("Nothing in type checking: they only make hints, errors and parameter lists readable", "Нічого в перевірці типів: вони лише роблять підказки, помилки та списки параметрів читабельними"),
      ),
      q(
        "variadic",
        L("`type Concat<A extends unknown[], B extends unknown[]> = [...A, ...B]`. What is `Concat<[string], [number, boolean]>`?", "`type Concat<A extends unknown[], B extends unknown[]> = [...A, ...B]`. Чим є `Concat<[string], [number, boolean]>`?"),
        [
          L("`(string | number | boolean)[]`", "`(string | number | boolean)[]`"),
          L("`[string, number, boolean]`", "`[string, number, boolean]`"),
          L("`[[string], [number, boolean]]`", "`[[string], [number, boolean]]`"),
          L("`never`", "`never`"),
        ],
        "b",
      ),
      q(
        "infer-last",
        L("`type Last<T extends unknown[]> = T extends [...unknown[], infer L] ? L : never`. What is `Last<[1, 2, 3]>`?", "`type Last<T extends unknown[]> = T extends [...unknown[], infer L] ? L : never`. Чим є `Last<[1, 2, 3]>`?"),
        [
          L("`1`", "`1`"),
          L("`3`", "`3`"),
          L("`1 | 2 | 3`", "`1 | 2 | 3`"),
          L("`never`: `infer` can't follow a rest element", "`never`: `infer` не може стояти після rest-елемента"),
        ],
        "b",
      ),
      q(
        "recursion-ok",
        L("Which of these are valid recursive types? Choose all that apply.", "Які з цих рекурсивних типів коректні? Оберіть усі."),
        [
          L("`type Json = string | number | boolean | null | Json[] | { [key: string]: Json }`", "`type Json = string | number | boolean | null | Json[] | { [key: string]: Json }`"),
          L("`type DeepReadonly<T> = { readonly [K in keyof T]: DeepReadonly<T[K]> }`", "`type DeepReadonly<T> = { readonly [K in keyof T]: DeepReadonly<T[K]> }`"),
          L("`type Tree = { value: number; children: Tree[] }`", "`type Tree = { value: number; children: Tree[] }`"),
          L("`type Loop = Loop | string`", "`type Loop = Loop | string`"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "depth-limit",
        L("A recursive conditional type fails with \"Type instantiation is excessively deep and possibly infinite\". What is the usual fix?", "Рекурсивний умовний тип падає з «Type instantiation is excessively deep and possibly infinite». Яке звичайне виправлення?"),
        [
          L("Turn off `strict`", "Вимкнути `strict`"),
          L("Make the recursion shallower", "Зробити рекурсію мілкішою"),
          L("Replace `type` with `interface`", "Замінити `type` на `interface`"),
          L("Add `as const` to the value", "Додати `as const` до значення"),
        ],
        "b",
        L("Make the recursion shallower: a depth counter, tail recursion, or a simpler type at the API boundary", "Зробити рекурсію мілкішою: лічильник глибини, хвостова рекурсія або простіший тип на межі API"),
      ),
    ]),
  ],
};

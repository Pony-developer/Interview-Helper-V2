import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const genericsModule: ModuleDef = {
  slug: "generics",
  title: L("Generics", "Узагальнення"),
  slides: [
    lecture("generics-basics", L("Generic functions, types and classes", "Узагальнені функції, типи та класи")),
    lecture("generic-constraints", L("Constraints, keyof and defaults", "Обмеження, keyof і значення за замовчуванням")),
    tsPractice({
      slug: "typed-collections",
      title: L("Practice: Typed collection helpers", "Практика: Типізовані помічники для колекцій"),
      starter: `function groupBy<T, K extends PropertyKey>(items: readonly T[], keyOf: (item: T) => K): Record<K, T[]> {
  return {} as Record<K, T[]>;
}

function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return [];
}

function maxBy<T>(items: readonly T[], score: (item: T) => number): T | undefined {
  return undefined;
}

class LruCache<K, V> {
  #items = new Map<K, V>();
  constructor(private readonly capacity: number) {}

  get(key: K): V | undefined {
    return undefined;
  }

  set(key: K, value: V): this {
    return this;
  }

  keys(): K[] {
    return [...this.#items.keys()];
  }
}

type Deal = { id: number; owner: string; stage: "lead" | "won" | "lost"; amount: number };
const deals: Deal[] = [
  { id: 1, owner: "Ann", stage: "won", amount: 1200 },
  { id: 2, owner: "Bob", stage: "lead", amount: 300 },
  { id: 3, owner: "Ann", stage: "lost", amount: 800 },
  { id: 4, owner: "Eve", stage: "won", amount: 2500 },
  { id: 5, owner: "Bob", stage: "won", amount: 400 },
];
const byStage = groupBy(deals, (d) => d.stage);
console.log(Object.keys(byStage), byStage.won.map((d) => d.id));
console.log(groupBy(["kiwi", "fig", "plum", "pear"], (w) => w.length));
console.log(pluck(deals, "owner"));
console.log(maxBy(deals, (d) => d.amount)?.id, maxBy([] as Deal[], (d) => d.amount));

const cache = new LruCache<string, number>(2);
cache.set("a", 1).set("b", 2);
cache.get("a");
cache.set("c", 3);
console.log(cache.keys(), cache.get("b"), cache.get("c"));
cache.set("a", 10);
console.log(cache.keys(), cache.get("a"));
`,
      solution: `function groupBy<T, K extends PropertyKey>(items: readonly T[], keyOf: (item: T) => K): Record<K, T[]> {
  const groups = {} as Record<K, T[]>;
  for (const item of items) {
    const key = keyOf(item);
    (groups[key] ??= []).push(item);
  }
  return groups;
}

function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

function maxBy<T>(items: readonly T[], score: (item: T) => number): T | undefined {
  let best: T | undefined;
  let bestScore = -Infinity;
  for (const item of items) {
    const s = score(item);
    if (s > bestScore) {
      best = item;
      bestScore = s;
    }
  }
  return best;
}

class LruCache<K, V> {
  #items = new Map<K, V>();
  constructor(private readonly capacity: number) {}

  get(key: K): V | undefined {
    if (!this.#items.has(key)) return undefined;
    const value = this.#items.get(key) as V;
    this.#items.delete(key);
    this.#items.set(key, value);
    return value;
  }

  set(key: K, value: V): this {
    this.#items.delete(key);
    this.#items.set(key, value);
    if (this.#items.size > this.capacity) {
      const oldest = this.#items.keys().next().value as K;
      this.#items.delete(oldest);
    }
    return this;
  }

  keys(): K[] {
    return [...this.#items.keys()];
  }
}

type Deal = { id: number; owner: string; stage: "lead" | "won" | "lost"; amount: number };
const deals: Deal[] = [
  { id: 1, owner: "Ann", stage: "won", amount: 1200 },
  { id: 2, owner: "Bob", stage: "lead", amount: 300 },
  { id: 3, owner: "Ann", stage: "lost", amount: 800 },
  { id: 4, owner: "Eve", stage: "won", amount: 2500 },
  { id: 5, owner: "Bob", stage: "won", amount: 400 },
];
const byStage = groupBy(deals, (d) => d.stage);
console.log(Object.keys(byStage), byStage.won.map((d) => d.id));
console.log(groupBy(["kiwi", "fig", "plum", "pear"], (w) => w.length));
console.log(pluck(deals, "owner"));
console.log(maxBy(deals, (d) => d.amount)?.id, maxBy([] as Deal[], (d) => d.amount));

const cache = new LruCache<string, number>(2);
cache.set("a", 1).set("b", 2);
cache.get("a");
cache.set("c", 3);
console.log(cache.keys(), cache.get("b"), cache.get("c"));
cache.set("a", 10);
console.log(cache.keys(), cache.get("a"));
`,
      expectedOutput: "[ 'won', 'lead', 'lost' ] [ 1, 4, 5 ]\n{ '3': [ 'fig' ], '4': [ 'kiwi', 'plum', 'pear' ] }\n[ 'Ann', 'Bob', 'Ann', 'Eve', 'Bob' ]\n4 undefined\n[ 'a', 'c' ] undefined 3\n[ 'c', 'a' ] 10\n",
    }),
    quiz("generics-quiz", L("Quiz: Generics", "Квіз: Узагальнення"), [
      q(
        "why-generic",
        L("Why write `function first<T>(xs: T[]): T | undefined` instead of `function first(xs: any[]): any`?", "Навіщо писати `function first<T>(xs: T[]): T | undefined` замість `function first(xs: any[]): any`?"),
        [
          L("It runs faster", "Вона швидше працює"),
          L("The result keeps the element type", "Результат зберігає тип елементів"),
          L("`any[]` doesn't accept arrays of objects", "`any[]` не приймає масиви об'єктів"),
          L("Generic functions are checked at run time", "Узагальнені функції перевіряються під час виконання"),
        ],
        "b",
        L("The result keeps the element type of the array passed in", "Результат зберігає тип елементів переданого масиву"),
      ),
      q(
        "inference",
        L("What is `T` in the call `identity([1, 2])` for `function identity<T>(x: T): T`?", "Чим є `T` у виклику `identity([1, 2])` для `function identity<T>(x: T): T`?"),
        [
          L("`number`", "`number`"),
          L("`number[]`", "`number[]`"),
          L("`[1, 2]`", "`[1, 2]`"),
          L("`unknown`", "`unknown`"),
        ],
        "b",
      ),
      q(
        "constraint",
        L("`function len<T>(x: T) { return x.length; }` doesn't compile. What fixes it?", "`function len<T>(x: T) { return x.length; }` не компілюється. Що це виправить?"),
        [
          L("`<T extends { length: number }>`", "`<T extends { length: number }>`"),
          L("`<T = string>`", "`<T = string>`"),
          L("`<T implements Array>`", "`<T implements Array>`"),
          L("`x as T`", "`x as T`"),
        ],
        "a",
      ),
      q(
        "keyof-constraint",
        L("`function get<T, K extends keyof T>(obj: T, key: K): T[K]`. What is the type of `get({ id: 1, name: \"A\" }, \"name\")`?", "`function get<T, K extends keyof T>(obj: T, key: K): T[K]`. Який тип має `get({ id: 1, name: \"A\" }, \"name\")`?"),
        [
          L("`string | number`", "`string | number`"),
          L("`string`", "`string`"),
          L("`unknown`", "`unknown`"),
          L("`\"name\"`", "`\"name\"`"),
        ],
        "b",
      ),
      q(
        "runtime",
        L("Inside `function make<T>()`, can you write `new T()` or `typeof x === T`?", "Чи можна всередині `function make<T>()` написати `new T()` або `typeof x === T`?"),
        [
          L("Yes, both", "Так, обидва"),
          L("Only `new T()`", "Лише `new T()`"),
          L("No", "Ні"),
          L("Only with `T extends object`", "Лише з `T extends object`"),
        ],
        "c",
        L("No: `T` is erased and doesn't exist at run time", "Ні: `T` стирається й під час виконання не існує"),
      ),
      q(
        "default",
        L("What does `type ApiResponse<T = unknown> = { data: T }` allow?", "Що дозволяє `type ApiResponse<T = unknown> = { data: T }`?"),
        [
          L("Writing `ApiResponse` without a type argument", "Писати `ApiResponse` без аргументу типу"),
          L("Only `unknown` as `T`", "Лише `unknown` як `T`"),
          L("Passing a value as `T`", "Передавати значення як `T`"),
          L("Nothing: defaults are only for functions", "Нічого: значення за замовчуванням є лише у функцій"),
        ],
        "a",
      ),
    ]),
  ],
};

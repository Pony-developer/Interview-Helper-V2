import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const iteratorsResourcesModule: ModuleDef = {
  slug: "iterators-resources",
  title: L("Iterators, symbols and resources", "Ітератори, символи та ресурси"),
  slides: [
    lecture("typed-iterators", L("Typing iterables, generators and async iteration", "Типізація ітерованих об'єктів, генераторів та асинхронної ітерації")),
    lecture("symbols-using", L("Symbols and explicit resource management with using", "Символи та явне керування ресурсами через using")),
    tsPractice({
      slug: "paged-reader",
      title: L("Practice: A paged reader that cleans up after itself", "Практика: Посторінкове читання, яке прибирає за собою"),
      starter: `// Older browsers don't have these symbols yet: give them the values TypeScript's helpers look for.
(Symbol as { dispose?: symbol }).dispose ??= Symbol.for("Symbol.dispose");
(Symbol as { asyncDispose?: symbol }).asyncDispose ??= Symbol.for("Symbol.asyncDispose");

type Contact = { id: number; name: string };
type Page<T> = { items: T[]; next?: number };

const ALL: Contact[] = Array.from({ length: 7 }, (_, i) => ({ id: i + 1, name: \`Contact \${i + 1}\` }));

class Connection implements Disposable {
  static opened = 0;
  readonly id = ++Connection.opened;

  constructor() {
    console.log(\`open #\${this.id}\`);
  }

  async fetchPage(start: number, size: number): Promise<Page<Contact>> {
    await Promise.resolve();
    console.log(\`  fetch #\${this.id} from \${start}\`);
    const end = start + size;
    return { items: ALL.slice(start, end), next: end < ALL.length ? end : undefined };
  }

  [Symbol.dispose]() {
    console.log(\`close #\${this.id}\`);
  }
}

async function* pages(conn: Connection, size: number): AsyncGenerator<Contact[], void, undefined> {
  // fetch page after page, following \`next\`
}

async function* items<T>(source: AsyncIterable<readonly T[]>): AsyncGenerator<T, void, undefined> {
  // one item at a time
}

async function take<T>(source: AsyncIterable<T>, n: number): Promise<T[]> {
  return [];
}

function* chunk<T>(list: Iterable<T>, size: number): Generator<T[], void, undefined> {}

async function firstNames(n: number): Promise<string[]> {
  const conn = new Connection();
  return [];
}

async function countAll(): Promise<number> {
  const conn = new Connection();
  return 0;
}

console.log(await firstNames(4));
console.log(await countAll());
console.log([...chunk([1, 2, 3, 4, 5], 2)]);
try {
  using conn = new Connection();
  await conn.fetchPage(0, 1);
  throw new Error("lost the network");
} catch (error) {
  console.log("caught:", (error as Error).message);
}
`,
      solution: `// Older browsers don't have these symbols yet: give them the values TypeScript's helpers look for.
(Symbol as { dispose?: symbol }).dispose ??= Symbol.for("Symbol.dispose");
(Symbol as { asyncDispose?: symbol }).asyncDispose ??= Symbol.for("Symbol.asyncDispose");

type Contact = { id: number; name: string };
type Page<T> = { items: T[]; next?: number };

const ALL: Contact[] = Array.from({ length: 7 }, (_, i) => ({ id: i + 1, name: \`Contact \${i + 1}\` }));

class Connection implements Disposable {
  static opened = 0;
  readonly id = ++Connection.opened;

  constructor() {
    console.log(\`open #\${this.id}\`);
  }

  async fetchPage(start: number, size: number): Promise<Page<Contact>> {
    await Promise.resolve();
    console.log(\`  fetch #\${this.id} from \${start}\`);
    const end = start + size;
    return { items: ALL.slice(start, end), next: end < ALL.length ? end : undefined };
  }

  [Symbol.dispose]() {
    console.log(\`close #\${this.id}\`);
  }
}

async function* pages(conn: Connection, size: number): AsyncGenerator<Contact[], void, undefined> {
  let start: number | undefined = 0;
  while (start !== undefined) {
    const page: Page<Contact> = await conn.fetchPage(start, size);
    yield page.items;
    start = page.next;
  }
}

async function* items<T>(source: AsyncIterable<readonly T[]>): AsyncGenerator<T, void, undefined> {
  for await (const page of source) yield* page;
}

async function take<T>(source: AsyncIterable<T>, n: number): Promise<T[]> {
  const out: T[] = [];
  if (n <= 0) return out;
  for await (const item of source) {
    out.push(item);
    if (out.length >= n) break;
  }
  return out;
}

function* chunk<T>(list: Iterable<T>, size: number): Generator<T[], void, undefined> {
  let current: T[] = [];
  for (const item of list) {
    current.push(item);
    if (current.length === size) {
      yield current;
      current = [];
    }
  }
  if (current.length > 0) yield current;
}

async function firstNames(n: number): Promise<string[]> {
  using conn = new Connection();
  const first = await take(items(pages(conn, 3)), n);
  return first.map((c) => c.name);
}

async function countAll(): Promise<number> {
  using conn = new Connection();
  let count = 0;
  for await (const _ of items(pages(conn, 3))) count++;
  return count;
}

console.log(await firstNames(4));
console.log(await countAll());
console.log([...chunk([1, 2, 3, 4, 5], 2)]);
try {
  using conn = new Connection();
  await conn.fetchPage(0, 1);
  throw new Error("lost the network");
} catch (error) {
  console.log("caught:", (error as Error).message);
}
`,
      expectedOutput: "open #1\n  fetch #1 from 0\n  fetch #1 from 3\nclose #1\n[ 'Contact 1', 'Contact 2', 'Contact 3', 'Contact 4' ]\nopen #2\n  fetch #2 from 0\n  fetch #2 from 3\n  fetch #2 from 6\nclose #2\n7\n[ [ 1, 2 ], [ 3, 4 ], [ 5 ] ]\nopen #3\n  fetch #3 from 0\nclose #3\ncaught: lost the network\n",
    }),
    quiz("iterators-resources-quiz", L("Quiz: Iterators, symbols and resources", "Квіз: Ітератори, символи та ресурси"), [
      q(
        "generator-type",
        L("In `Generator<T, TReturn, TNext>`, what is `TNext`?", "Що таке `TNext` у `Generator<T, TReturn, TNext>`?"),
        [
          L("The type of the next yielded value", "Тип наступного значення, що віддається через yield"),
          L("The type of the `next(value)` argument", "Тип аргументу в `next(value)`"),
          L("The type of the value after `return`", "Тип значення після `return`"),
          L("The number of remaining items", "Кількість елементів, що лишилися"),
        ],
        "b",
        L("The type of the value passed to `next(value)`, which a `yield` expression evaluates to", "Тип значення, переданого в `next(value)`, яке стає результатом виразу `yield`"),
      ),
      q(
        "iterable-param",
        L("A function only loops over its argument with `for...of`. Which parameter type accepts arrays, sets, strings and generators?", "Функція лише проходить аргумент через `for...of`. Який тип параметра приймає масиви, множини, рядки та генератори?"),
        [
          L("`T[]`", "`T[]`"),
          L("`Iterable<T>`", "`Iterable<T>`"),
          L("`Iterator<T>`", "`Iterator<T>`"),
          L("`ArrayLike<T>`", "`ArrayLike<T>`"),
        ],
        "b",
      ),
      q(
        "for-await",
        L("What does `for await (const x of source)` require of `source`?", "Що вимагає `for await (const x of source)` від `source`?"),
        [
          L("Only an `AsyncIterable<T>`", "Лише `AsyncIterable<T>`"),
          L("An async or a plain iterable", "Async або звичайний iterable"),
          L("A `Promise<T[]>`", "`Promise<T[]>`"),
          L("A `ReadableStream` only", "Лише `ReadableStream`"),
        ],
        "b",
        L("An `AsyncIterable<T>` or a plain `Iterable<T>` (possibly of promises)", "`AsyncIterable<T>` або звичайний `Iterable<T>` (можливо, промісів)"),
      ),
      q(
        "break",
        L("A `for await` loop breaks out of an async generator after two items. What happens to the generator?", "Цикл `for await` виходить з асинхронного генератора після двох елементів. Що стається з генератором?"),
        [
          L("It keeps running in the background", "Він працює далі у фоні"),
          L("Its `return()` is called", "Викликається його `return()`"),
          L("It throws an error", "Він кидає помилку"),
          L("It restarts from the beginning next time", "Наступного разу він почне спочатку"),
        ],
        "b",
        L("Its `return()` is called: pending `finally` blocks run and it doesn't fetch more", "Викликається його `return()`: виконуються блоки `finally`, і він більше нічого не завантажує"),
      ),
      q(
        "unique-symbol",
        L("What is the type of `KEY` in `const KEY = Symbol(\"key\")`?", "Який тип у `KEY` у `const KEY = Symbol(\"key\")`?"),
        [
          L("`symbol`", "`symbol`"),
          L("`typeof KEY`", "`typeof KEY`"),
          L("`\"key\"`", "`\"key\"`"),
          L("`string`", "`string`"),
        ],
        "b",
        L("`typeof KEY`, a `unique symbol`, so it can be a property key in types", "`typeof KEY`, тобто `unique symbol`, тож його можна використовувати як ключ властивості в типах"),
      ),
      q(
        "using",
        L("`using conn = open();` is declared at the top of a function. When is `conn[Symbol.dispose]()` called?", "`using conn = open();` оголошено на початку функції. Коли викликається `conn[Symbol.dispose]()`?"),
        [
          L("When the garbage collector frees `conn`", "Коли збирач сміття звільняє `conn`"),
          L("When the block ends, by `return` or by an exception", "Коли блок завершується, через `return` чи через виняток"),
          L("Only if the function returns normally", "Лише якщо функція повертається нормально"),
          L("Never: you still have to call it yourself", "Ніколи: його все одно треба викликати самому"),
        ],
        "b",
      ),
    ]),
  ],
};

import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const asyncErrorsModule: ModuleDef = {
  slug: "async-errors",
  title: L("Async code and errors", "Асинхронний код і помилки"),
  slides: [
    lecture("typing-async", L("Typing promises and async functions", "Типізація промісів та async-функцій")),
    lecture("typed-errors", L("Errors: unknown in catch, custom errors and Result", "Помилки: unknown у catch, власні помилки та Result")),
    tsPractice({
      slug: "safe-loader",
      title: L("Practice: A loader that never throws", "Практика: Завантажувач, що не кидає винятків"),
      starter: `type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

class HttpError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "HttpError";
  }
}

type Contact = { id: string; name: string };

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function fetchContact(id: string): Promise<Contact> {
  await delay(10);
  if (id === "404") throw new HttpError(404, "Contact not found");
  if (id === "boom") throw "the server sent garbage";
  if (id === "null") throw null;
  return { id, name: \`Contact \${id}\` };
}

function errorMessage(error: unknown): string {
  return "";
}

async function attempt<T>(work: () => Promise<T>): Promise<Result<T>> {
  return { ok: false, error: "not implemented" };
}

async function loadMany(ids: string[]): Promise<{ loaded: Contact[]; failed: string[] }> {
  return { loaded: [], failed: [] };
}

console.log(await attempt(() => fetchContact("7")));
console.log(await attempt(() => fetchContact("404")));
console.log(await attempt(() => fetchContact("boom")));
console.log(await attempt(() => fetchContact("null")));
console.log(await loadMany(["1", "404", "2", "boom"]));
const both = await Promise.all([fetchContact("a"), fetchContact("b")]);
console.log(both.map((c) => c.name).join(" & "));
`,
      solution: `type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

class HttpError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "HttpError";
  }
}

type Contact = { id: string; name: string };

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function fetchContact(id: string): Promise<Contact> {
  await delay(10);
  if (id === "404") throw new HttpError(404, "Contact not found");
  if (id === "boom") throw "the server sent garbage";
  if (id === "null") throw null;
  return { id, name: \`Contact \${id}\` };
}

function errorMessage(error: unknown): string {
  if (error instanceof HttpError) return \`HTTP \${error.status}: \${error.message}\`;
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Unknown error";
}

async function attempt<T>(work: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, value: await work() };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

async function loadMany(ids: string[]): Promise<{ loaded: Contact[]; failed: string[] }> {
  const results = await Promise.all(ids.map((id) => attempt(() => fetchContact(id))));
  const loaded: Contact[] = [];
  const failed: string[] = [];
  results.forEach((result, i) => {
    if (result.ok) loaded.push(result.value);
    else failed.push(\`\${ids[i]}: \${result.error}\`);
  });
  return { loaded, failed };
}

console.log(await attempt(() => fetchContact("7")));
console.log(await attempt(() => fetchContact("404")));
console.log(await attempt(() => fetchContact("boom")));
console.log(await attempt(() => fetchContact("null")));
console.log(await loadMany(["1", "404", "2", "boom"]));
const both = await Promise.all([fetchContact("a"), fetchContact("b")]);
console.log(both.map((c) => c.name).join(" & "));
`,
      expectedOutput: "{ ok: true, value: { id: '7', name: 'Contact 7' } }\n{ ok: false, error: 'HTTP 404: Contact not found' }\n{ ok: false, error: 'the server sent garbage' }\n{ ok: false, error: 'Unknown error' }\n{\n  loaded: [ { id: '1', name: 'Contact 1' }, { id: '2', name: 'Contact 2' } ],\n  failed: [ '404: HTTP 404: Contact not found', 'boom: the server sent garbage' ]\n}\nContact a & Contact b\n",
    }),
    quiz("async-errors-quiz", L("Quiz: Async code and errors", "Квіз: Асинхронний код і помилки"), [
      q(
        "async-return",
        L("`async function count() { return 5; }`. What is its return type?", "`async function count() { return 5; }`. Який у неї тип результату?"),
        [
          L("`number`", "`number`"),
          L("`Promise<number>`", "`Promise<number>`"),
          L("`Promise<void>`", "`Promise<void>`"),
          L("`Promise<any>`", "`Promise<any>`"),
        ],
        "b",
      ),
      q(
        "promise-all",
        L("What is the type of `await Promise.all([loadUser(), loadOrders()])` where they return `Promise<User>` and `Promise<Order[]>`?", "Який тип має `await Promise.all([loadUser(), loadOrders()])`, якщо функції повертають `Promise<User>` і `Promise<Order[]>`?"),
        [
          L("`(User | Order[])[]`", "`(User | Order[])[]`"),
          L("`[User, Order[]]`", "`[User, Order[]]`"),
          L("`Promise<[User, Order[]]>`", "`Promise<[User, Order[]]>`"),
          L("`any[]`", "`any[]`"),
        ],
        "b",
      ),
      q(
        "catch-unknown",
        L("With `strict`, what is the type of `e` in `catch (e)`?", "Який тип має `e` у `catch (e)` зі `strict`?"),
        [
          L("`Error`", "`Error`"),
          L("`any`", "`any`"),
          L("`unknown`", "`unknown`"),
          L("`never`", "`never`"),
        ],
        "c",
      ),
      q(
        "why-unknown",
        L("Why isn't the caught value typed as `Error`?", "Чому спійманому значенню не дають тип `Error`?"),
        [
          L("JavaScript can throw any value", "JavaScript може кинути будь-яке значення"),
          L("Because `Error` is a class", "Бо `Error` — це клас"),
          L("It would slow the program down", "Це сповільнило б програму"),
          L("Errors are erased at run time", "Помилки стираються під час виконання"),
        ],
        "a",
        L("JavaScript can throw any value: a string, `null`, an object", "JavaScript може кинути будь-яке значення: рядок, `null`, об'єкт"),
      ),
      q(
        "floating",
        L("A function calls `save()` (returns a promise) without `await` or `.catch`. What is the risk?", "Функція викликає `save()` (повертає проміс) без `await` чи `.catch`. У чому ризик?"),
        [
          L("None: the compiler awaits it automatically", "Жодного: компілятор сам його дочекається"),
          L("Its failure becomes an unhandled rejection", "Збій стане необробленим відхиленням"),
          L("It runs twice", "Він виконається двічі"),
          L("It is a compile error", "Це помилка компіляції"),
        ],
        "b",
        L("Its failure becomes an unhandled rejection and the caller doesn't wait for it", "Його збій стане необробленим відхиленням, а викликач на нього не чекатиме"),
      ),
      q(
        "result-type",
        L("What is an advantage of returning `Result<T, E>` instead of throwing?", "У чому перевага повертання `Result<T, E>` замість кидання винятку?"),
        [
          L("The type shows the possible failure", "Можливий збій стає частиною типу"),
          L("It is always faster", "Це завжди швидше"),
          L("It removes the need for `async`", "Тоді не потрібен `async`"),
          L("Exceptions don't work in TypeScript", "Винятки не працюють у TypeScript"),
        ],
        "a",
        L("The possible failure is part of the type, so callers must handle it", "Можливий збій стає частиною типу, тож викликачі мусять його обробити"),
      ),
    ]),
  ],
};

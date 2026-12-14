## catch дає вам unknown

JavaScript може кинути (`throw`) що завгодно: `Error`, рядок, `null`, звичайний об'єкт. Тож зі `strict` (`useUnknownInCatchVariables`) спіймане значення має тип `unknown`:

```ts
try {
  await save();
} catch (e) {
  console.log(e.message);       // error: 'e' is of type 'unknown'
  if (e instanceof Error) console.log(e.message); // ok
}
```

Невеликий помічник робить блоки catch короткими:

```ts
function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  return "Unknown error";
}
```

Синтаксису, щоб указати, які помилки кидає функція, немає. Задокументуйте це або зробіть збої частиною типу результату (нижче).

## Власні класи помилок

```ts
class HttpError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "HttpError";
  }
}

class ValidationError extends Error {
  constructor(public readonly field: string, message: string) {
    super(`${field}: ${message}`);
    this.name = "ValidationError";
  }
}

try {
  await submit(form);
} catch (e) {
  if (e instanceof ValidationError) highlight(e.field);
  else if (e instanceof HttpError && e.status === 401) redirectToLogin();
  else throw e;           // don't swallow what you can't handle
}
```

Задавайте `name`, щоб у журналах було `HttpError: …`, а не `Error: …`. Усе, чого ви не очікуєте, кидайте далі.

Починаючи з ES2022 `new Error(message, { cause })` зберігає початкову помилку, коли ви загортаєте одну в іншу.

## Типи Result: збої в сигнатурі

Винятків не видно в типі функції. Коли збій — нормальний результат (валідація, «не знайдено», розбір введення користувача), повертайте його:

```ts
type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

function parseAge(input: string): Result<number> {
  const n = Number(input);
  if (!Number.isInteger(n) || n < 0) return { ok: false, error: `"${input}" is not an age` };
  return { ok: true, value: n };
}

const r = parseAge(form.age);
if (!r.ok) {
  showError(r.error);
  return;
}
save(r.value); // number
```

Викликач **не може** забути про збій: `value` немає, доки не перевірено `ok`.

Винятки — для неочікуваного (помилка в коді, мережа впала), результати — для очікуваного (некоректне введення).

## never для функцій, що не повертаються

```ts
function fail(message: string): never {
  throw new Error(message);
}

const id = params.get("id") ?? fail("id is required"); // string
```

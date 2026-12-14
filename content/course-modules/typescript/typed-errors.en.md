## catch gives you unknown

JavaScript can `throw` anything: an `Error`, a string, `null`, a plain object. So with `strict` (`useUnknownInCatchVariables`), the caught value is `unknown`:

```ts
try {
  await save();
} catch (e) {
  console.log(e.message);       // error: 'e' is of type 'unknown'
  if (e instanceof Error) console.log(e.message); // ok
}
```

A small helper keeps catch blocks short:

```ts
function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  return "Unknown error";
}
```

There is no syntax for typing which errors a function throws. Document it, or make failures part of the return type (below).

## Custom error classes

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

Set `name`, so logs show `HttpError: …` instead of `Error: …`. Rethrow anything you don't expect.

Since ES2022, `new Error(message, { cause })` keeps the original error when you wrap one in another.

## Result types: failures in the signature

Exceptions are invisible in a function's type. When failure is a normal outcome (validation, "not found", parsing user input), return it instead:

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

The caller **can't** forget the failure: there's no `value` until `ok` is checked.

Use exceptions for the unexpected (a bug, the network is down) and results for the expected (invalid input).

## never for functions that don't return

```ts
function fail(message: string): never {
  throw new Error(message);
}

const id = params.get("id") ?? fail("id is required"); // string
```

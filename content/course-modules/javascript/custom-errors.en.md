Your own error classes let the caller tell situations apart and carry data.

```js
class AppError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = this.constructor.name;   // correct name in every child
  }
}
class ValidationError extends AppError {
  constructor(field, message) {
    super(message);
    this.field = field;
  }
}
try {
  throw new ValidationError("email", "must contain @");
} catch (e) {
  if (e instanceof ValidationError) console.log(e.name, e.field, e.message);
}
// ValidationError email must contain @
```

## Wrapping: a low-level error becomes a high-level one

The code that shows a page doesn't care that line 3 of a JSON was broken. It wants to know "the config didn't load". Wrap the error and keep the original in `cause`:

```js
function loadConfig(text) {
  try {
    return JSON.parse(text);
  } catch (cause) {
    throw new AppError("Config didn't load", { cause });
  }
}
try {
  loadConfig("{");
} catch (e) {
  console.log(e.message, "<-", e.cause.name); // Config didn't load <- SyntaxError
}
```

## Throw or return?

| Kind of failure | Example | Approach |
| --- | --- | --- |
| A programmer's mistake | wrong argument type | throw, fix the code |
| Expected | wrong password, 404 | return a result such as `{ ok: false, error }` |
| Unexpected, external | the network is down | throw, catch near the top |

## The last line of defence

Unhandled errors should still be logged:

```js
// browser
window.addEventListener("error", (e) => report(e.error));
window.addEventListener("unhandledrejection", (e) => report(e.reason));
// Node
process.on("uncaughtException", (e) => { report(e); process.exit(1); });
```

These handlers are for **reporting**, not for continuing as if nothing had happened.

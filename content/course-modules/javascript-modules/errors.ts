import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const errorsModule: ModuleDef = {
  slug: "errors",
  title: L("Error handling", "Обробка помилок"),
  slides: [
    lecture("try-catch", L("try, catch and finally", "try, catch і finally")),
    lecture("custom-errors", L("Custom errors and error strategy", "Власні помилки та стратегія обробки")),
    jsPractice({
      slug: "validate-user",
      title: L("Practice: Validate with custom errors", "Практика: Перевірка з власними помилками"),
      starter: `class ValidationError extends Error {}

function validateUser(user) {
  return user;
}

function tryValidate(user) {
  return "ok";
}

console.log(tryValidate({ name: "Ann", age: 30 }));
console.log(tryValidate({ name: "  ", age: 30 }));
console.log(tryValidate({ name: "Bob", age: 30.5 }));
try {
  tryValidate(null);
} catch (e) {
  console.log("passed through:", e.name);
}
const e = new ValidationError("f", "m");
console.log(e.name, e.field, e.message, e instanceof Error);
`,
      solution: `class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function validateUser(user) {
  if (typeof user.name !== "string" || user.name.trim() === "") throw new ValidationError("name", "required");
  if (!Number.isInteger(user.age) || user.age < 0 || user.age > 150) throw new ValidationError("age", "out of range");
  return user;
}

function tryValidate(user) {
  try {
    validateUser(user);
    return "ok";
  } catch (error) {
    if (error instanceof ValidationError) return \`\${error.field}: \${error.message}\`;
    throw error;
  }
}

console.log(tryValidate({ name: "Ann", age: 30 }));
console.log(tryValidate({ name: "  ", age: 30 }));
console.log(tryValidate({ name: "Bob", age: 30.5 }));
try {
  tryValidate(null);
} catch (e) {
  console.log("passed through:", e.name);
}
const e = new ValidationError("f", "m");
console.log(e.name, e.field, e.message, e instanceof Error);
`,
      expectedOutput: "ok\nname: required\nage: out of range\npassed through: TypeError\nValidationError f m true\n",
    }),
    jsPractice({
      slug: "error-chain",
      title: L("Practice: Error chain", "Практика: Ланцюжок помилок"),
      starter: `function wrap(message, fn) {
  return fn();
}

function explain(error) {
  return error.message;
}

const readFile = () => {
  throw new Error("file not found");
};
const loadConfig = () => wrap("config failed", readFile);
const start = () => wrap("app failed", loadConfig);

try {
  start();
} catch (e) {
  console.log(explain(e));
}
console.log(wrap("fine", () => 42));
try {
  wrap("strange", () => {
    throw "a string";
  });
} catch (e) {
  console.log(explain(e));
}
`,
      solution: `function wrap(message, fn) {
  try {
    return fn();
  } catch (cause) {
    throw new Error(message, { cause });
  }
}

function explain(error) {
  const parts = [];
  let current = error;
  while (current !== undefined) {
    if (!(current instanceof Error)) {
      parts.push(String(current));
      break;
    }
    parts.push(current.message);
    current = current.cause;
  }
  return parts.join(" <- ");
}

const readFile = () => {
  throw new Error("file not found");
};
const loadConfig = () => wrap("config failed", readFile);
const start = () => wrap("app failed", loadConfig);

try {
  start();
} catch (e) {
  console.log(explain(e));
}
console.log(wrap("fine", () => 42));
try {
  wrap("strange", () => {
    throw "a string";
  });
} catch (e) {
  console.log(explain(e));
}
`,
      expectedOutput: "app failed <- config failed <- file not found\n42\nstrange <- a string\n",
    }),
    quiz("errors-quiz", L("Quiz: Error handling", "Квіз: Обробка помилок"), [
      q(
        "finally-return",
        L("What does this function return?\n\n```js\nfunction f() {\n  try { return 1; } finally { return 2; }\n}\n```", "Що поверне ця функція?\n\n```js\nfunction f() {\n  try { return 1; } finally { return 2; }\n}\n```"),
        [
          L("`1`", "`1`"),
          L("`undefined`", "`undefined`"),
          L("An error", "Помилку"),
          L("`2`", "`2`"),
        ],
        "d",
      ),
      q(
        "async-throw",
        L("Will `catch` work here?\n\n```js\ntry {\n  setTimeout(() => { throw new Error(\"x\"); }, 0);\n} catch (e) {\n  console.log(\"caught\");\n}\n```", "Чи спрацює тут `catch`?\n\n```js\ntry {\n  setTimeout(() => { throw new Error(\"x\"); }, 0);\n} catch (e) {\n  console.log(\"caught\");\n}\n```"),
        [
          L("Yes, but only in strict mode", "Так, але лише у строгому режимі"),
          L("No: timers can't throw", "Ні: таймери не можуть кидати помилки"),
          L("No: it runs after `try`", "Ні: він спрацює після `try`"),
          L("Yes, it prints `caught`", "Так, надрукує `caught`"),
        ],
        "c",
        L("No: the callback runs after the `try` block has finished", "Ні: колбек виконається вже після завершення блоку `try`"),
      ),
      q(
        "error-type",
        L("Which error does `null.length` throw?", "Яку помилку кине `null.length`?"),
        [
          L("`RangeError`", "`RangeError`"),
          L("`TypeError`", "`TypeError`"),
          L("`SyntaxError`", "`SyntaxError`"),
          L("`ReferenceError`", "`ReferenceError`"),
        ],
        "b",
      ),
      q(
        "order",
        L("What does this print?\n\n```js\ntry {\n  console.log(\"a\");\n  throw new Error(\"x\");\n  console.log(\"b\");\n} catch {\n  console.log(\"c\");\n} finally {\n  console.log(\"d\");\n}\n```", "Що це надрукує?\n\n```js\ntry {\n  console.log(\"a\");\n  throw new Error(\"x\");\n  console.log(\"b\");\n} catch {\n  console.log(\"c\");\n} finally {\n  console.log(\"d\");\n}\n```"),
        [
          L("`a b c d`", "`a b c d`"),
          L("`a d`", "`a d`"),
          L("`a c`", "`a c`"),
          L("`a c d`", "`a c d`"),
        ],
        "d",
      ),
      q(
        "cause",
        L("What is the `cause` option of `new Error(message, { cause })` for?", "Для чого потрібна опція `cause` у `new Error(message, { cause })`?"),
        [
          L("To set the error's name", "Щоб задати ім'я помилки"),
          L("To stop the program", "Щоб зупинити програму"),
          L("To keep the first error", "Щоб не втратити першу"),
          L("To hide the stack", "Щоб приховати стек"),
        ],
        "c",
        L("To keep the original error when you throw a new one", "Щоб зберегти вихідну помилку, коли кидаєте нову"),
      ),
      q(
        "rethrow",
        L("Why check the error type in `catch` and throw unknown errors again?", "Навіщо в `catch` перевіряти тип помилки й кидати невідомі далі?"),
        [
          L("It is faster", "Так швидше"),
          L("To keep bugs visible", "Щоб баги не ховалися"),
          L("`catch` requires it", "Цього вимагає `catch`"),
          L("To get a longer stack", "Щоб отримати довший стек"),
        ],
        "b",
        L("So that real bugs aren't silently hidden", "Щоб справжні баги не ховалися мовчки"),
      ),
    ]),
  ],
};

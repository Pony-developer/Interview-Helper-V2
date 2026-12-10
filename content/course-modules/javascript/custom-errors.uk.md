Власні класи помилок дають змогу розрізняти ситуації й передавати дані.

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

## Обгортання: низькорівнева помилка стає високорівневою

Коду, що показує сторінку, байдуже, що в JSON зіпсовано третій рядок. Йому треба знати «конфігурація не завантажилася». Загорніть помилку, а вихідну збережіть у `cause`:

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

## Кидати чи повертати?

| Вид збою | Приклад | Підхід |
| --- | --- | --- |
| Помилка програміста | хибний тип аргументу | кинути й виправити код |
| Очікуваний | хибний пароль, 404 | повернути результат на кшталт `{ ok: false, error }` |
| Несподіваний, зовнішній | немає мережі | кинути, зловити ближче до верху |

## Остання лінія оборони

Необроблені помилки все одно треба записати:

```js
// browser
window.addEventListener("error", (e) => report(e.error));
window.addEventListener("unhandledrejection", (e) => report(e.reason));
// Node
process.on("uncaughtException", (e) => { report(e); process.exit(1); });
```

Ці обробники — для **звітування**, а не для того, щоб працювати далі, ніби нічого не сталося.

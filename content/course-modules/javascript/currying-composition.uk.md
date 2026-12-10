## Часткове застосування та каррування

**Часткове застосування** фіксує частину аргументів зараз, а решту бере потім. **Каррування** перетворює `f(a, b, c)` на `f(a)(b)(c)`.

```js
const log = (level) => (time) => (msg) => `[${level}] ${time} ${msg}`;
const error = log("ERROR");
const errorNow = error("12:00");
console.log(errorNow("disk is full")); // [ERROR] 12:00 disk is full
```

Користь: із загальних функцій виходять спеціалізовані, готові для `map` і `filter`:

```js
const prop = (key) => (obj) => obj[key];
const gt = (n) => (x) => x > n;
const people = [{ age: 20 }, { age: 40 }];
console.log(people.map(prop("age")).filter(gt(30))); // [ 40 ]
```

## Композиція

Малі функції складаються у більші. `pipe` читається зліва направо, `compose` — справа наліво:

```js
const pipe = (...fns) => (x) => fns.reduce((acc, fn) => fn(acc), x);
const cleanName = pipe(
  (s) => s.trim(),
  (s) => s.toLowerCase(),
  (s) => s.replace(/\s+/g, " "),
);
console.log(cleanName("  Ivan   FRANKO ")); // ivan franko
```

Кожна функція в конвеєрі приймає рівно одне значення, тому каррування й композиція дружать: функцію двох аргументів каррують, щоб вона підійшла.

## Стиль без аргументів

`list.map((x) => double(x))` можна записати як `list.map(double)`. Гарно, але пам'ятайте пастку `parseInt`: колбек отримує більше аргументів, ніж здається.

## Не перестарайтеся

| Добре | Занадто |
| --- | --- |
| `users.filter(isActive).map(getName)` | п'ять вкладених `compose(curry(flip(...)))` |
| каррований `prop("id")` | карувати кожну функцію проєкту |

JavaScript — не Haskell. Якщо колезі треба хвилину виконувати код у голові, звичайний цикл `for` був кращим.

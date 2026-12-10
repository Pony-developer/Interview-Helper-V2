`async`/`await` — це спосіб писати код на промісах так, щоб він читався згори вниз.

```js
const wait = (ms, v) => new Promise((r) => setTimeout(r, ms, v));

async function loadProfile(id) {
  try {
    const user = await wait(10, { id, name: "Ann" });
    const posts = await wait(10, ["hello"]);
    return `${user.name}: ${posts.length} post`;
  } catch (error) {
    return "failed";
  }
}
console.log(await loadProfile(1)); // Ann: 1 post
```

Два правила:

- `async`-функція **завжди повертає проміс**: повернуте значення його виконує, кинута помилка — відхиляє;
- `await` призупиняє **цю функцію** (а не всю програму), доки проміс не завершиться, а тоді дає його значення або кидає помилку.

## Що насправді робить await

Усе після `await` — як тіло `then`: воно стає мікрозавданням.

```js
async function f() {
  console.log("2");
  await null;           // even a non-promise makes the rest asynchronous
  console.log("4");
}
console.log("1");
f();
console.log("3");       // 1 2 3 4
```

## return чи return await

Усередині `try` різниця важлива:

```js
async function safe() {
  try {
    return await risky();   // the error is caught here
  } catch {
    return "fallback";
  }
}
```

Із `return risky()` проміс покинув би функцію ще до своєї невдачі, і `catch` її не побачив би.

## Де дозволено await

Усередині `async`-функцій і на верхньому рівні ES-модулів. У звичайному колбеку — ні:

```js
// items.forEach((x) => { await save(x); });  // SyntaxError
for (const x of [1, 2]) await wait(1, x);      // fine: one after another
```

Остерігайтеся `forEach(async ...)`: він компілюється, але `forEach` ігнорує повернуті проміси, тож ніхто не чекає, а помилки губляться.

Чотири методи ви вже знаєте з оглядової лекції. Тепер про те, що питають далі: крайні випадки, звіти про помилки та новіші методи.

## Спільні правила

- Приймають **будь-який ітерований об'єкт**: масив, `Set`, генератор.
- Звичайні значення обгортають через `Promise.resolve`, тож промісів і значень може бути порівну.
- **Не запускають** роботу. Вона почалася, коли ви створили проміси; метод лише збирає результати.
- **Не скасовують** тих, хто не встиг.

| | `[]` | Один відхилено | Усі відхилено |
| --- | --- | --- | --- |
| `all` | `[]` | відхиляється одразу | перша причина |
| `allSettled` | `[]` | чекає на решту | масив звітів |
| `race` | **висить вічно** | вирішує перший за часом | перша причина |
| `any` | AggregateError | ігнорує | AggregateError |

## all: порядок і сувора відмова

Результати йдуть у порядку **входу**, а не завершення. Тому їх зручно деструктурувати:

```js
const wait = (ms, v) => new Promise((r) => setTimeout(r, ms, v));
const [user, posts] = await Promise.all([wait(20, "Ann"), wait(5, ["hi"])]);
console.log(user, posts); // Ann [ 'hi' ]
```

Об'єкт замість масиву теж нескладно:

```js
async function allProps(object) {
  const entries = Object.entries(object).map(async ([k, p]) => [k, await p]);
  return Object.fromEntries(await Promise.all(entries));
}
console.log(await allProps({ a: Promise.resolve(1), b: 2 })); // { a: 1, b: 2 }
```

## allSettled: розібрати звіти

Кожен звіт — це `{ status: "fulfilled", value }` або `{ status: "rejected", reason }`:

```js
const jobs = [Promise.resolve(1), Promise.reject(new Error("disk full")), 3];
const reports = await Promise.allSettled(jobs);
const values = reports.filter((r) => r.status === "fulfilled").map((r) => r.value);
const errors = reports.filter((r) => r.status === "rejected").map((r) => r.reason.message);
console.log(values, errors); // [ 1, 3 ] [ 'disk full' ]
```

Сам він не відхиляється ніколи, тож `catch` після нього нічого не зловить. Перевіряти звіти мусите ви.

## any: усі причини в AggregateError

```js
try {
  await Promise.any([
    Promise.reject(new Error("mirror 1")),
    Promise.reject(new Error("mirror 2")),
  ]);
} catch (e) {
  console.log(e.name, e.errors.map((x) => x.message));
  // AggregateError [ 'mirror 1', 'mirror 2' ]
}
```

`race` бере першого, хто **завершився**, `any` — першого, хто **впорався**. Для дзеркал і резервних серверів потрібен `any`: швидка відмова одного не має перемогти.

## resolve і reject

`Promise.resolve(x)` робить із чого завгодно проміс, а справжній проміс повертає **без змін**:

```js
const p = Promise.resolve(1);
console.log(Promise.resolve(p) === p);            // true
console.log(new Promise((r) => r(p)) === p);      // false: a new one
```

Це зручно, коли функція інколи має відповідь одразу: вона завжди повертає проміс, і той, хто її викликає, пише один і той самий код.

## Promise.try: синхронна помилка теж стане відхиленням

```js
const parse = (text) => JSON.parse(text);   // may throw synchronously

// Promise.resolve(parse("{")) would throw before any promise exists
Promise.try(parse, "{").catch((e) => console.log(e.name)); // SyntaxError
```

`Promise.try(fn, ...args)` одразу викликає `fn` і загортає все: значення, проміс чи виняток. У старіших середовищах те саме робить `new Promise((r) => r(fn()))`.

## Promise.withResolvers

Дає проміс разом із його `resolve` і `reject`, коли завершить його хтось інший:

```js
const { promise, resolve } = Promise.withResolvers();
setTimeout(resolve, 5, "closed by the user");
console.log(await promise); // closed by the user
```

## Як обрати

1. Без усіх результатів далі не піти → `all`.
2. Корисна й частина → `allSettled`.
3. Однакові джерела, досить одного → `any`.
4. Обмеження часу → `race` або `AbortSignal.timeout(ms)`, який ще й скасує запит.
5. Елементів сотні → жоден із них: візьміть пул, щоб не запустити все відразу.

Докладніше: [Promise API](https://uk.javascript.info/promise-api).

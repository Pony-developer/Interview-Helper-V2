## Promise<T>

Проміс узагальнений за значенням, з яким він виконується:

```ts
const ready: Promise<void> = new Promise((resolve) => setTimeout(resolve, 100));
const answer: Promise<number> = Promise.resolve(42);

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
```

`new Promise<T>(...)` потребує аргументу типу, коли більше ніщо не підказує компілятору, що приймає `resolve`.

## async-функції

`async`-функція завжди повертає проміс. Пишіть тип того, що повертаєте, загорнутий у `Promise`:

```ts
async function loadContact(id: string): Promise<Contact> {
  const res = await fetch(`/api/contacts/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as Contact;   // json() returns Promise<any>: be honest about it
}

const c = await loadContact("1"); // Contact
```

`res.json()` повертає `Promise<any>`. Приведення типу — це обіцянка компілятору, а не перевірка; на межах програми перевіряйте дані (див. модуль про безпеку під час виконання).

## Типізований помічник для fetch

```ts
async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${init?.method ?? "GET"} ${url}: HTTP ${res.status}`);
  return (await res.json()) as T;
}

const accounts = await getJson<Account[]>("/api/accounts");
```

## Комбінатори зберігають типи

```ts
const [user, orders] = await Promise.all([loadUser(id), loadOrders(id)]);
// user: User, orders: Order[]: Promise.all on a tuple gives a tuple

const results = await Promise.allSettled([loadUser(id), loadOrders(id)]);
for (const r of results) {
  if (r.status === "fulfilled") console.log(r.value);
  else console.error(r.reason);   // reason: any
}

const first = await Promise.race([loadUser(id), timeout(5000)]);
```

`allSettled` повертає розмічене об'єднання за полем `status`: звуження дає вам `value` або `reason`.

## Awaited

`Awaited<T>` — це те, що дає `await`: він розгортає вкладені проміси.

```ts
type A = Awaited<Promise<Promise<number>>>; // number
type Data = Awaited<ReturnType<typeof loadContact>>; // Contact
```

## Від колбеків до промісів

Старі API приймають колбеки. Загорніть їх один раз і з типами:

```ts
function readSetting(key: string): Promise<string | null> {
  return new Promise((resolve, reject) => {
    legacyApi.get(key, (err: Error | null, value?: string) => {
      if (err) reject(err);
      else resolve(value ?? null);
    });
  });
}
```

## «Плаваючі» проміси

Виклик async-функції без `await`, `return` чи `.catch()` губить її помилки та порядок виконання:

```ts
async function onSave() {
  save();          // bug: the function finishes before saving, errors become unhandled rejections
  await save();    // correct
  void track();    // deliberate fire-and-forget, marked with 'void'
}
```

Компілятор цього не помічає, а правило лінтера `@typescript-eslint/no-floating-promises` — помічає. Увімкніть його.

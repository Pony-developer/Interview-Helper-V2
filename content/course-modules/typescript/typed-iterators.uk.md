## Інтерфейси ітерації

`for...of`, розгортання та деструктуризація в JavaScript працюють через один протокол. TypeScript описує його трьома інтерфейсами:

| Тип | Що має | Приклад |
| --- | --- | --- |
| `Iterable<T>` | метод `[Symbol.iterator]()`, який повертає ітератор | масиви, рядки, `Map`, `Set`, генератори |
| `Iterator<T, TReturn, TNext>` | `next()`, що повертає `{ done, value }` | те, що повертає `[Symbol.iterator]()` |
| `IterableIterator<T>` | і те, і те | `map.entries()`, кожен генератор |

Для параметрів просіть мінімум потрібного. Функція, яка лише проходить циклом, має приймати `Iterable<T>`, тож можна передати масив, `Set`, рядок чи генератор:

```ts
function sum(values: Iterable<number>): number {
  let total = 0;
  for (const v of values) total += v;
  return total;
}
sum([1, 2, 3]);
sum(new Set([4, 5]));
```

Просіть `readonly T[]`, коли потрібні індекси чи `length`.

## Генератори

Функція-генератор повертає `Generator<T, TReturn, TNext>`:

- `T`: що видає `yield`;
- `TReturn`: що видає `return` (останнє `{ done: true, value }`);
- `TNext`: що викликач передає в `next(value)`; це значення стає результатом виразу `yield`.

```ts
function* ids(prefix: string): Generator<string, void, undefined> {
  let n = 1;
  while (true) yield `${prefix}-${n++}`;
}

const gen = ids("INV");
gen.next().value; // "INV-1"
```

Здебільшого тип результату можна не писати: TypeScript його виведе. Пишіть його, коли генератор — частина публічного API або коли використовуєте `TNext`:

```ts
function* dialog(): Generator<string, number, string> {
  const name = yield "What's your name?";  // name: string
  const city = yield `Hi ${name}, where do you live?`;
  return name.length + city.length;
}
```

`yield*` делегує іншому ітерованому об'єкту й видає його значення по одному.

## Асинхронна ітерація

Асинхронні генератори (`async function*`) повертають `AsyncGenerator<T, TReturn, TNext>`, і їх проходять через `for await`:

```ts
async function* pages(url: string): AsyncGenerator<Contact[]> {
  let next: string | undefined = url;
  while (next) {
    const res = await fetch(next);
    const body: { value: Contact[]; nextLink?: string } = await res.json();
    yield body.value;
    next = body.nextLink;
  }
}

for await (const page of pages("/api/contacts")) render(page);
```

Посторінкове читання результатів OData чи Dataverse (`@odata.nextLink`), читання потоку частинами або опитування черги — усе це має таку форму. `for await` приймає й звичайний ітерований об'єкт промісів.

## Лінивість і ранній вихід

Генератори нічого не роблять, доки хтось не попросить наступне значення. Коли споживач виходить із циклу `for...of` чи `for await` раніше (`break`, `return` або виняток), середовище викликає метод ітератора `return()`: генератор зупиняється, виконуються його блоки `finally`, і нових сторінок ніхто не завантажує. Тому «взяти перші 10 контактів» із посторінкового генератора завантажує лише потрібні сторінки.

## Помічники ітераторів

Новіші середовища додають методи самим ітераторам: `map`, `filter`, `take`, `drop`, `flatMap`, `reduce`, `toArray` і `Iterator.from`. З `lib: ["ESNext"]` (TypeScript 5.6+) вони типізовані, а генератори повертають тип `IteratorObject`, який їх містить:

```ts
const firstThree = ids("INV").take(3).toArray(); // string[]
```

Перш ніж покладатися на них у продакшні, перевірте, чи їх підтримують ваші цільові браузери.

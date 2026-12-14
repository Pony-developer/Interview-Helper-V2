## Проблема

```ts
function firstAny(items: any[]): any {
  return items[0];
}
const n = firstAny([1, 2, 3]); // any: the compiler forgot it was a number
n.toUpperCase();               // no error, crashes at run time
```

## Параметри типу

**Узагальнена** функція приймає тип як параметр, записаний у кутових дужках:

```ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}

const n = first([1, 2, 3]);      // T = number, so n: number | undefined
const s = first(["a", "b"]);     // T = string
const u = first<User>([]);       // T given explicitly
```

Зазвичай компілятор **виводить** `T` з аргументів; явно пишіть його лише тоді, коли виводити нема з чого.

`T` — це просто назва. Однолітерні назви (`T`, `K`, `V`) звичні для коротких функцій, а описові (`TItem`, `TResponse`) краще читаються в довгих.

## Кілька параметрів типу

```ts
function mapValues<K extends string, A, B>(obj: Record<K, A>, fn: (a: A) => B): Record<K, B> {
  const out = {} as Record<K, B>;
  for (const key in obj) out[key] = fn(obj[key]);
  return out;
}

mapValues({ a: 1, b: 2 }, (n) => n > 1); // Record<"a" | "b", boolean>
```

## Узагальнені типи та інтерфейси

```ts
type ApiResponse<T> = {
  data: T;
  status: number;
};

interface Repository<T> {
  getById(id: string): Promise<T | undefined>;
  save(item: T): Promise<void>;
}

const r: ApiResponse<User[]> = { data: [], status: 200 };
```

Узагальнені типи ви вже щодня використовуєте: `Array<T>`, `Promise<T>`, `Map<K, V>`, `Set<T>`, `Record<K, V>`.

## Узагальнені класи

```ts
class Stack<T> {
  #items: T[] = [];
  push(item: T): this {
    this.#items.push(item);
    return this;
  }
  pop(): T | undefined {
    return this.#items.pop();
  }
}

const s = new Stack<number>().push(1).push(2);
s.push("3"); // error
```

## Узагальнення теж стираються

`T` існує лише під час компіляції. Не можна написати `new T()`, `x instanceof T` чи `typeof x === T`. Якщо коду потрібен тип під час виконання, передайте щось реальне: конструктор, валідатор, ключ.

```ts
function create<T>(ctor: new () => T): T {
  return new ctor();
}
```

## Не зловживайте ними

Параметр типу, що трапляється лише раз, нічого не дає:

```ts
function log<T>(value: T): void { console.log(value); } // just use unknown
function log(value: unknown): void { console.log(value); }
```

Узагальнення корисне, коли воно **пов'язує** типи: вхід із виходом або два параметри між собою.

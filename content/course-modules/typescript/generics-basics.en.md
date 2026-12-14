## The problem

```ts
function firstAny(items: any[]): any {
  return items[0];
}
const n = firstAny([1, 2, 3]); // any: the compiler forgot it was a number
n.toUpperCase();               // no error, crashes at run time
```

## Type parameters

A **generic** function takes a type as a parameter, written in angle brackets:

```ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}

const n = first([1, 2, 3]);      // T = number, so n: number | undefined
const s = first(["a", "b"]);     // T = string
const u = first<User>([]);       // T given explicitly
```

Usually the compiler **infers** `T` from the arguments; write it explicitly only when there is nothing to infer from.

`T` is just a name. Single letters (`T`, `K`, `V`) are conventional for short functions; descriptive names (`TItem`, `TResponse`) read better in long ones.

## Several type parameters

```ts
function mapValues<K extends string, A, B>(obj: Record<K, A>, fn: (a: A) => B): Record<K, B> {
  const out = {} as Record<K, B>;
  for (const key in obj) out[key] = fn(obj[key]);
  return out;
}

mapValues({ a: 1, b: 2 }, (n) => n > 1); // Record<"a" | "b", boolean>
```

## Generic types and interfaces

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

You already use generic types every day: `Array<T>`, `Promise<T>`, `Map<K, V>`, `Set<T>`, `Record<K, V>`.

## Generic classes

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

## Generics are erased too

`T` exists only while compiling. You can't write `new T()`, `x instanceof T` or `typeof x === T`. If the code needs the type at run time, pass something real: a constructor, a validator, a key.

```ts
function create<T>(ctor: new () => T): T {
  return new ctor();
}
```

## Don't overuse them

A type parameter that appears only once adds nothing:

```ts
function log<T>(value: T): void { console.log(value); } // just use unknown
function log(value: unknown): void { console.log(value); }
```

A generic is useful when it **connects** types: an input with an output, or two parameters with each other.

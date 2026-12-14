Interviewers like small snippets where the obvious answer is wrong. Here are the usual ones, with the reason behind each.

## 1. Excess property checks only for fresh literals

```ts
type Point = { x: number };
const p1: Point = { x: 1, y: 2 };      // error: 'y' does not exist in type 'Point'
const tmp = { x: 1, y: 2 };
const p2: Point = tmp;                 // fine: structural typing, extra fields allowed
```

The literal check catches typos; a variable is just "something with at least `x`".

## 2. Arrays are covariant, and that's unsound

```ts
class Animal { name = "" }
class Dog extends Animal { bark() {} }
class Cat extends Animal { meow() {} }

const dogs: Dog[] = [];
const animals: Animal[] = dogs;  // allowed
animals.push(new Cat());         // allowed
dogs[0].bark();                  // crashes at run time
```

TypeScript trades soundness for convenience here. `readonly Dog[]` avoids the problem: a readonly array can't be pushed to.

## 3. Methods are bivariant

```ts
interface Handlers {
  onProperty: (e: MouseEvent) => void;   // checked strictly
  onMethod(e: MouseEvent): void;         // checked loosely (bivariant)
}
const h: Handlers = {
  onProperty: (e: Event) => {},   // ok: a handler for any Event can take a MouseEvent
  onMethod(e: PointerEvent) {},   // also ok, even though not every MouseEvent is a PointerEvent
};
```

`strictFunctionTypes` applies only to function-type properties. Prefer the property syntax in your own interfaces when it matters.

## 4. Object.keys returns string[]

```ts
const user = { id: 1, name: "Ann" };
for (const key of Object.keys(user)) {
  user[key];   // error: 'string' can't be used to index
}
```

Because of structural typing, the object may have more keys than its type says, so `keyof typeof user` would be a lie. Cast deliberately (`as (keyof typeof user)[]`) or use `Object.entries`.

## 5. Readonly is shallow, and `const` isn't readonly

```ts
const settings = { theme: "dark" };
settings.theme = "light";               // allowed: const protects the variable, not the object
const frozen: Readonly<{ tags: string[] }> = { tags: [] };
frozen.tags.push("x");                  // allowed: Readonly is one level deep
```

## 6. Index access without noUncheckedIndexedAccess

```ts
const names: string[] = [];
const first = names[0];      // string, really undefined
first.toUpperCase();         // compiles, crashes
```

## 7. Optional versus undefined

```ts
type A = { phone?: string };           // may be missing
type B = { phone: string | undefined }; // must be present, may be undefined
const b: B = {};                        // error: 'phone' is missing
```

## 8. Narrowing lost in callbacks

```ts
function show(user: { name: string } | null) {
  if (!user) return;
  setTimeout(() => console.log(user.name)); // ok: 'user' is a parameter never reassigned
}
let current: { name: string } | null = load();
if (current) setTimeout(() => current.name); // error: 'current' is reassigned below
current = null;
```

Since TypeScript 5.4 a closure keeps the narrowing if it is created after the variable's last assignment; before 5.4 both examples were errors.

## 9. {} accepts almost everything

```ts
const a: {} = 42;        // ok
const b: {} = "text";    // ok
const c: {} = null;      // error
```

Use `object` for "any non-primitive" and `Record<string, unknown>` for "a plain object".

## 10. Enums accept other numbers

```ts
enum Level { Low, High }
const n: number = 7;
const l: Level = n; // compiles
```

## How to answer

State what the compiler does, then **why** (structural typing, soundness traded for convenience, erasure), then how to avoid it (`readonly`, a flag, a guard). That last part is what shows experience.

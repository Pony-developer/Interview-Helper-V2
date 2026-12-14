Типи захищають вас лише всередині програми. Усе, що приходить **ззовні**, не перевірене: HTTP-відповіді, `JSON.parse`, `localStorage`, параметри URL, поля форм, повідомлення з iframe, Web API Dynamics 365. Вважайте це `unknown` і перевіряйте один раз, на межі. Після цього решта коду може довіряти типам.

## as — це не перевірка

```ts
const user = (await res.json()) as User; // the compiler believes you; nothing is checked
user.name.toUpperCase();                 // crashes if the API sent { fullName: ... }
```

## Type guards

Функція, що повертає `value is T`, перевіряє значення й звужує його тип:

```ts
type Contact = { id: string; email: string; age?: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isContact(value: unknown): value is Contact {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.email === "string" &&
    (value.age === undefined || typeof value.age === "number")
  );
}

const data: unknown = JSON.parse(text);
if (isContact(data)) data.email; // Contact
```

## Assertion-функції

Коли єдина розумна реакція на погані дані — зупинитися, використовуйте `asserts`:

```ts
function assertContact(value: unknown): asserts value is Contact {
  if (!isContact(value)) throw new Error("Invalid contact payload");
}

const data: unknown = await res.json();
assertContact(data);
data.email; // Contact from here on
```

Assertion-функцію треба викликати через ім'я з явним типом (оголошення функції або типізований `const`), а не через стрілкову функцію з виведеним типом.

## Бібліотеки валідації

Рукописні type guards годяться для кількох типів. Для багатьох використовуйте бібліотеку схем, як-от **Zod**, Valibot чи ArkType: схема перевіряє під час виконання **і** дає тип, тож вони ніколи не розійдуться.

```ts
import { z } from "zod";

const Contact = z.object({ id: z.string(), email: z.string().email(), age: z.number().optional() });
type Contact = z.infer<typeof Contact>;

const result = Contact.safeParse(await res.json());
if (!result.success) console.error(result.error.issues);
else save(result.data); // Contact
```

## Брендовані типи

Структурна типізація дає змогу передати будь-який `string` туди, де очікують інший `string`. **Бренд** робить схожі значення несумісними:

```ts
type Brand<T, B extends string> = T & { readonly __brand: B };
type AccountId = Brand<string, "AccountId">;
type ContactId = Brand<string, "ContactId">;

function asAccountId(value: string): AccountId {
  if (!/^[0-9a-f-]{36}$/i.test(value)) throw new Error(`Not an id: ${value}`);
  return value as AccountId;   // the only place where the cast happens
}

function loadAccount(id: AccountId) { /* ... */ }

loadAccount(contactId);          // error: ContactId isn't AccountId
loadAccount("some text");        // error: a plain string isn't AccountId
loadAccount(asAccountId(input)); // ok: checked once
```

Бренд існує лише в типах; під час виконання значення — звичайний рядок. Функція, що його створює, — єдине місце, де відбувається перевірка.

## satisfies для власних констант

Для значень, які ви пишете самі, `satisfies` перевіряє форму й водночас зберігає точний тип:

```ts
const columns = {
  name: { label: "Name", width: 200 },
  revenue: { label: "Revenue", width: 120 },
} satisfies Record<string, { label: string; width: number }>;
```

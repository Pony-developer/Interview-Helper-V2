TypeScript постачається з узагальненими допоміжними типами, які перетворюють інші типи. Вони позбавляють від повторення типу з дрібними змінами.

## Зміна властивостей

| Тип | Результат |
| --- | --- |
| `Partial<T>` | кожна властивість необов'язкова |
| `Required<T>` | кожна властивість обов'язкова |
| `Readonly<T>` | кожна властивість `readonly` (поверхнево) |
| `Pick<T, K>` | лише ключі `K` |
| `Omit<T, K>` | усі ключі, крім `K` |
| `Record<K, V>` | об'єкт із ключами `K` і значеннями `V` |

```ts
type Contact = { id: string; name: string; email: string; phone?: string };

type ContactUpdate = Partial<Omit<Contact, "id">>;     // what a PATCH request may send
type ContactCard = Pick<Contact, "name" | "email">;    // what a list shows
type ContactsById = Record<string, Contact>;
type StatusLabels = Record<"draft" | "active", string>; // must have both keys
```

`Omit<T, K>` не перевіряє, що `K` — справжній ключ: `Omit<Contact, "emial">` мовчки лишить усе. Багато команд додають строгу версію: `type StrictOmit<T, K extends keyof T> = Omit<T, K>`.

## Робота з об'єднаннями

| Тип | Результат |
| --- | --- |
| `Exclude<U, X>` | члени `U`, які не можна присвоїти `X` |
| `Extract<U, X>` | члени `U`, які можна присвоїти `X` |
| `NonNullable<T>` | `T` без `null` і `undefined` |

```ts
type Status = "draft" | "active" | "closed" | null;
type OpenStatus = Exclude<Status, "closed" | null>;  // "draft" | "active"
type Defined = NonNullable<Status>;                  // "draft" | "active" | "closed"

type Event = { type: "click"; x: number } | { type: "key"; key: string };
type ClickEvent = Extract<Event, { type: "click" }>;
```

## Робота з функціями

| Тип | Результат |
| --- | --- |
| `ReturnType<F>` | тип результату функціонального типу |
| `Parameters<F>` | типи її параметрів як кортеж |
| `Awaited<T>` | що дає `await` для `T` |
| `InstanceType<C>` | тип екземпляра конструктора |

```ts
async function loadAccount(id: string, withContacts = false) {
  return { id, name: "Contoso", contacts: withContacts ? [] : undefined };
}

type Args = Parameters<typeof loadAccount>;               // [id: string, withContacts?: boolean]
type Account = Awaited<ReturnType<typeof loadAccount>>;   // the object, not the Promise
```

Це зручно з бібліотеками, які не експортують своїх типів: виведіть їх із функцій.

## Помічники для рядків

`Uppercase<S>`, `Lowercase<S>`, `Capitalize<S>` і `Uncapitalize<S>` змінюють рядкові літеральні типи: `Capitalize<"save">` — це `"Save"`.

## Комбінування

Службові типи вкладаються один в одного. Читайте зсередини назовні:

```ts
type NewContact = Omit<Contact, "id"> & Partial<Pick<Contact, "id">>;
// everything except id, plus an optional id
```

Якщо комбінацію не зрозуміти без коментаря, дайте їй ім'я через `type`. Іменований тип ще й дає зрозумілі повідомлення про помилки.

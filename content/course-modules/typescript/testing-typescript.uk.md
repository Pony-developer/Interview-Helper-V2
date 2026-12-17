## Тести виконують JavaScript

Vitest, Jest із `ts-jest` у швидкому «ізольованому» режимі, `tsx` і вбудоване стирання типів у Node прибирають типи й виконують JavaScript, що лишився. Типів вони не перевіряють. Тож зелений набір тестів нічого не каже про помилки типів, а червоний `tsc` нічого не каже про поведінку. CI потрібні обидва кроки:

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  }
}
```

Перевіряйте типи й у тестових файлах (включіть їх у `tsconfig`). Тест, що викликає функцію з хибними аргументами, — зламаний тест, навіть якщо він проходить.

## Типізовані тестові дані

Фабрики з перевизначеннями через `Partial` роблять тестові дані короткими й узгодженими зі справжніми типами:

```ts
function makeContact(overrides: Partial<Contact> = {}): Contact {
  return { id: "C-1", firstName: "Ann", lastName: "Lee", email: "ann@contoso.com", ...overrides };
}

it("hides contacts without email", () => {
  const list = [makeContact(), makeContact({ id: "C-2", email: undefined })];
  expect(withEmail(list)).toHaveLength(1);
});
```

Коли в `Contact` з'явиться нова обов'язкова властивість, перестане компілюватися фабрика в одному місці, а не зламаються п'ятдесят тестів.

## Типізовані моки

Простий `vi.fn()` приймає що завгодно й повертає `any`. Дайте йому сигнатуру того, що він замінює:

```ts
import { vi, expect, it } from "vitest";

const fetchContact = vi.fn<(id: string) => Promise<Contact>>();
fetchContact.mockResolvedValue(makeContact());
fetchContact.mockResolvedValue({ id: 1 }); // error: not a Contact

const service = new ContactService(fetchContact); // checked against the constructor
await service.load("C-1");
expect(fetchContact).toHaveBeenCalledWith("C-1");
```

`vi.mocked(fn)` (у Jest — `jest.mocked`) дає тип мока функції модуля, яку замінив `vi.mock`. Уникайте `as any` у тестах: мок, що більше не відповідає справжньому API, має не компілюватися, бо саме таке розходження тести й мають ловити.

Залежності, передані параметрами (`new ContactService(fetchContact)`), набагато легше мокати, ніж модулі, імпортовані глибоко в коді. Типізація й так підштовхує до такого дизайну.

## Тестування самих типів

Бібліотеки, спільні утиліти й усе з хитрими узагальненнями заслуговують на тести типів: виведеного результату та викликів, які **не** мають компілюватися.

```ts
import { expectTypeOf, test } from "vitest";

test("getPath infers the value type", () => {
  expectTypeOf(getPath(settings, "grid.pageSize")).toEqualTypeOf<number>();
  expectTypeOf(getPath(settings, "theme")).toEqualTypeOf<Settings["theme"]>();

  // @ts-expect-error: unknown path
  getPath(settings, "grid.size");
});
```

`expectTypeOf` нічого не робить під час виконання; його перевіряє компілятор — або звичайним запуском `tsc`, або через `vitest --typecheck`. Рядок з `@ts-expect-error` — негативний тест: якщо хтось послабить тип так, що хибний виклик скомпілюється, помилкою стане вже непотрібна директива. Окремі інструменти роблять те саме: `tsd` для пакетів і `expect-type` — бібліотека, на якій побудовано `expectTypeOf`.

## Що чим тестувати

| Питання | Інструмент |
| --- | --- |
| Чи правильно воно поводиться? | модульні тести (Vitest, Jest) |
| Чи всюди його правильно використовують? | `tsc --noEmit` |
| Чи виводять мої узагальнені типи те, що я обіцяю? | тести типів (`expectTypeOf`, `@ts-expect-error`) |
| Чи зовнішні дані такі, як я припускав? | перевірка під час виконання, протестована на хибних вхідних даних |

Не пишіть модульних тестів на те, що вже гарантує компілятор («кидає виняток, якщо `id` не рядок» у повністю типізованому коді); витрачайте їх на логіку та на межі, де типи закінчуються.
